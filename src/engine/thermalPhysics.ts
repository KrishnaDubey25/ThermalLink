import { TelemetryPoint, ZoneConfig, RiskLevel, WhatIfParameters, WhatIfResults } from '../types';

/**
 * Format seconds into standard "MMm SSs" or "HHh MMm" display
 */
export function formatMarginTime(seconds: number): string {
  if (seconds <= 0) return '00m 00s (LIMIT REACHED)';
  if (seconds > 3600 * 2) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

/**
 * Calculate dynamic Risk Level based on Thermal Margin and Temperature headroom
 */
export function calculateRiskLevel(marginSec: number, temp: number, criticalTemp: number): RiskLevel {
  const headroomTemp = criticalTemp - temp;
  if (marginSec < 180 || headroomTemp <= 2.0) {
    return 'CRITICAL';
  }
  if (marginSec < 360 || headroomTemp <= 5.0) {
    return 'ELEVATED';
  }
  if (marginSec < 600 || headroomTemp <= 8.0) {
    return 'MODERATE';
  }
  if (marginSec < 900) {
    return 'LOW';
  }
  return 'SAFE';
}

/**
 * Thermodynamic constants for data center cooling physics
 */
export const THERMAL_CONSTANTS = {
  SPECIFIC_HEAT_WATER_GLYCOL: 3.85, // kJ/(kg*K)
  AIR_DENSITY_CP: 1.204 * 1.005, // kJ/(m3*K)
  LIQUID_COOLING_ETA: 0.92, // High heat transfer coefficient
  AIR_COOLING_ETA: 0.68,
  HYBRID_COOLING_ETA: 0.88,
  MAX_SAFE_DIE_TEMP: 85.0, // °C
  AIR_CRITICAL_TEMP: 38.0, // Rack exhaust °C
  LIQUID_CRITICAL_TEMP: 68.0, // Coolant supply/return threshold
  HYBRID_CRITICAL_TEMP: 54.0,
};

/**
 * Calculate thermal margin (seconds until critical limit under current thermal trajectory)
 */
export function computeThermalMargin(
  currentTemp: number,
  criticalTemp: number,
  dTdt: number, // °C per minute
  workloadPct: number,
  coolingPowerKw: number
): number {
  const headroom = Math.max(0, criticalTemp - currentTemp);
  
  if (dTdt > 0.05) {
    // Actively heating up: Margin is governed by rate of temperature rise
    const minutesToLimit = headroom / dTdt;
    return Math.max(15, Math.min(7200, Math.round(minutesToLimit * 60)));
  } else {
    // Steady state or cooling down: Thermal margin represents safe buffer capacity
    // based on available cooling reserve
    const baseBufferMinutes = (headroom / criticalTemp) * 22; // up to ~18 mins for standard steady state
    const workloadPenalty = (workloadPct / 100) * 4;
    const adjustedMinutes = Math.max(4, baseBufferMinutes - workloadPenalty + (coolingPowerKw > 4 ? 2 : 0));
    return Math.round(adjustedMinutes * 60);
  }
}

/**
 * Physics-informed simulation update for a zone
 */
export function simulateZoneTelemetry(
  config: ZoneConfig,
  prev: TelemetryPoint,
  workloadTarget: number,
  flowModifier: number, // multiplier (e.g. 0.4 for low flow, 1.0 for normal)
  vibrationModifier: number,
  fanDegradation: number, // 0 = normal, 0.4 = degraded
  tickNoise: boolean = true
): { telemetry: TelemetryPoint; dTdt: number; riskLevel: RiskLevel } {
  // Smoothly blend workload towards target
  const workload = prev.workloadPct + (workloadTarget - prev.workloadPct) * 0.15 + (tickNoise ? (Math.random() - 0.5) * 0.4 : 0);
  const clampedWorkload = Math.max(10, Math.min(100, workload));

  // Heat generated Q_in (kW) ~ proportional to IT/GPU load
  const itBaseKw = config.id === 'zone-b' ? 8.5 : config.id === 'zone-c' ? 6.2 : 4.5;
  const qGenerated = (clampedWorkload / 100) * itBaseKw * 1.1;

  // Coolant flow rate
  let targetFlow = config.nominalFlowRate * flowModifier;
  if (config.id === 'zone-a') {
    // For air cooling, flow is fan air CFM (indexed 20-60)
    targetFlow = config.nominalFlowRate * (1 - fanDegradation * 0.6);
  }
  const flowNoise = tickNoise ? (Math.random() - 0.5) * 0.3 : 0;
  const currentFlow = Math.max(5.0, prev.flowRate + (targetFlow - prev.flowRate) * 0.2 + flowNoise);

  // Pressure (kPa)
  let basePressure = config.id === 'zone-b' ? 220 : config.id === 'zone-c' ? 180 : 101.3;
  if (flowModifier < 0.6) {
    basePressure = basePressure * 0.75; // pressure drop during flow restriction
  }
  const pressureNoise = tickNoise ? (Math.random() - 0.5) * 1.2 : 0;
  const currentPressure = Math.max(50, prev.pressure + (basePressure - prev.pressure) * 0.15 + pressureNoise);

  // Cooling heat removal capability Q_out (kW)
  const heatRemovalCoeff = config.id === 'zone-b' ? 0.22 : config.id === 'zone-c' ? 0.18 : 0.12;
  const qRemoved = currentFlow * heatRemovalCoeff * (1 - fanDegradation * 0.3);

  // Net thermal imbalance
  const deltaQ = qGenerated - qRemoved; // net heat accumulating in system

  // Temperature dynamics: dT/dt (°C / min)
  const thermalCapacitance = config.id === 'zone-b' ? 1.8 : config.id === 'zone-c' ? 2.4 : 3.2; // kJ/K
  const rawDtdt = (deltaQ / thermalCapacitance) * 0.8;
  const dTdt = Math.max(-2.5, Math.min(4.0, rawDtdt));

  // Update temperature
  const tempStep = (dTdt / 60) * 2; // for ~2s simulation tick
  const tempNoise = tickNoise ? (Math.random() - 0.5) * 0.08 : 0;
  
  // Natural return towards equilibrium
  let newTemp = prev.temperature + tempStep + tempNoise;
  
  // Boundary clamps
  const minTemp = config.id === 'zone-a' ? 20.0 : 22.0;
  const maxTemp = config.criticalTemp + 6.0;
  newTemp = Math.max(minTemp, Math.min(maxTemp, Number(newTemp.toFixed(2))));

  // Vibration (mm/s RMS)
  const baseVib = config.id === 'zone-b' ? 1.4 : config.id === 'zone-c' ? 1.1 : 0.9;
  const targetVib = baseVib * vibrationModifier + (currentFlow < 20 ? 1.2 : 0);
  const vibNoise = tickNoise ? (Math.random() - 0.5) * 0.08 : 0;
  const currentVib = Math.max(0.2, Number((prev.vibration + (targetVib - prev.vibration) * 0.2 + vibNoise).toFixed(2)));

  // Power (kW) = IT Load Power + Cooling infrastructure power
  const coolingPower = (currentFlow * 0.04) + (config.id === 'zone-a' ? 1.8 : 1.2);
  const totalPower = Number((qGenerated + coolingPower).toFixed(2));

  // Humidity (% RH)
  const baseHum = 48.0;
  const currentHumidity = Math.max(30, Math.min(75, Number((prev.humidity + (baseHum - prev.humidity) * 0.05 + (tickNoise ? (Math.random() - 0.5) * 0.4 : 0)).toFixed(1))));

  // Calculate Thermal Margin
  const thermalMarginSec = computeThermalMargin(
    newTemp,
    config.criticalTemp,
    dTdt,
    clampedWorkload,
    coolingPower
  );

  const riskLevel = calculateRiskLevel(thermalMarginSec, newTemp, config.criticalTemp);

  const pue = Number((totalPower / Math.max(0.5, qGenerated)).toFixed(3));

  const telemetry: TelemetryPoint = {
    timestamp: Date.now(),
    temperature: newTemp,
    flowRate: Number(currentFlow.toFixed(1)),
    pressure: Number(currentPressure.toFixed(1)),
    vibration: currentVib,
    powerKw: totalPower,
    humidity: currentHumidity,
    workloadPct: Math.round(clampedWorkload),
    thermalMarginSec,
    thermalMarginFormatted: formatMarginTime(thermalMarginSec),
    coolingEnergyKw: Number(coolingPower.toFixed(2)),
    pue: Math.max(1.08, Math.min(1.85, pue)),
  };

  return {
    telemetry,
    dTdt: Number(dTdt.toFixed(3)),
    riskLevel,
  };
}

/**
 * Compute What-If analytical simulation instantaneously
 */
export function calculateWhatIf(params: WhatIfParameters): WhatIfResults {
  // IT Heat generation
  const heatKw = (params.itWorkload / 100) * 8.0;
  
  // Total cooling capacity
  const effectiveCooling = (params.flowRate * 0.18 * (params.pumpSpeed / 100)) + 
                          ((params.fanSpeed / 100) * 2.2) * (params.coolingCapacity / 100);

  // Equilibrium temp approximation
  const ambientTemp = 24.0;
  const thermalResistance = 1.6 / Math.max(0.8, effectiveCooling);
  const simulatedTemp = Number((ambientTemp + heatKw * thermalResistance).toFixed(1));

  // Imbalance rate
  const deltaQ = heatKw - effectiveCooling;
  const estimatedDtdt = deltaQ * 0.5;

  const criticalTemp = 60.0;
  const marginSec = computeThermalMargin(simulatedTemp, criticalTemp, estimatedDtdt, params.itWorkload, effectiveCooling);
  const riskLevel = calculateRiskLevel(marginSec, simulatedTemp, criticalTemp);

  // Energy consumption
  const pumpPowerKw = Math.pow(params.pumpSpeed / 100, 2.7) * 1.8;
  const fanPowerKw = Math.pow(params.fanSpeed / 100, 2.8) * 1.4;
  const chillerPowerKw = (effectiveCooling / 3.8) * (params.coolingCapacity / 100);
  const totalCoolingPower = pumpPowerKw + fanPowerKw + chillerPowerKw;
  const totalEnergy = Number((heatKw + totalCoolingPower).toFixed(2));
  const pue = Number((totalEnergy / Math.max(0.1, heatKw)).toFixed(3));
  const cop = Number((effectiveCooling / Math.max(0.2, totalCoolingPower)).toFixed(2));

  // Safety checks
  const safetyViolations: string[] = [];
  if (simulatedTemp >= 58.0) {
    safetyViolations.push('Temperature approaches/exceeds safe component die threshold (58°C)');
  }
  if (params.flowRate < 15.0 && params.itWorkload > 60) {
    safetyViolations.push('Flow rate below minimum safety limit (15 L/min) for high compute workload');
  }
  if (params.pumpSpeed < 30 && params.fanSpeed < 30 && params.itWorkload > 50) {
    safetyViolations.push('Cooling throttle violates minimum redundant airflow/pump safety envelope');
  }

  return {
    temperature: simulatedTemp,
    thermalMarginSec: marginSec,
    thermalMarginFormatted: formatMarginTime(marginSec),
    riskLevel,
    energyConsumptionKw: totalEnergy,
    pue: Math.max(1.05, Math.min(2.1, pue)),
    cop: Math.max(1.5, Math.min(6.5, cop)),
    safetyViolations,
  };
}
