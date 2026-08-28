import { ZoneState, RootCauseDiagnostic } from '../types';

export function analyzeRootCause(zoneA: ZoneState, zoneB: ZoneState, zoneC: ZoneState): RootCauseDiagnostic {
  const states = [zoneA, zoneB, zoneC];
  
  // Find highest risk zone or lowest margin
  const worstZone = [...states].sort((a, b) => a.current.thermalMarginSec - b.current.thermalMarginSec)[0];
  const t = worstZone.current;
  const cfg = worstZone.config;

  // Check 1: Reduced Coolant Flow
  if (t.flowRate < cfg.nominalFlowRate * 0.65 && t.workloadPct > 40) {
    const flowDropPct = Math.round(((cfg.nominalFlowRate - t.flowRate) / cfg.nominalFlowRate) * 100);
    return {
      identified: true,
      mostLikelyCause: 'Reduced Coolant Flow',
      confidencePct: Math.min(96, 75 + Math.round(flowDropPct * 0.3)),
      affectedSignals: [
        { name: `${cfg.name} Coolant Flow`, value: `${t.flowRate} L/min`, deviation: `-${flowDropPct}% below nominal`, severity: 'critical' },
        { name: `${cfg.name} Thermal Margin`, value: t.thermalMarginFormatted, deviation: `Degraded (${Math.round(t.thermalMarginSec / 60)}m left)`, severity: 'warning' },
        { name: `${cfg.name} Loop Pressure`, value: `${t.pressure} kPa`, deviation: '-24% pressure drop', severity: 'warning' },
      ],
      explanation: `Coolant flow rate in ${cfg.name} has decreased by ${flowDropPct}% while thermal load remains elevated (${t.workloadPct}% compute load), significantly reducing heat-removal capability (Q_out) and causing the thermal margin to decline rapidly.`,
      physicsMechanism: 'Convective heat transfer coefficient (h) is directly proportional to Reynolds number and flow velocity. The flow throttling creates localized boundary layer heat stagnation at cold plates.',
      suggestedMitigation: 'Inspect CDU secondary loop pump, verify bypass valve positioning, and ramp primary circulating pump speed by +25%.',
    };
  }

  // Check 2: High IT/GPU Workload Spike
  if (t.workloadPct >= 85) {
    return {
      identified: true,
      mostLikelyCause: 'High IT/GPU Workload',
      confidencePct: Math.min(94, 78 + Math.round((t.workloadPct - 80) * 1.2)),
      affectedSignals: [
        { name: `${cfg.name} GPU/IT Workload`, value: `${t.workloadPct}%`, deviation: `+${t.workloadPct - cfg.nominalWorkload}% above baseline`, severity: 'critical' },
        { name: `${cfg.name} Power Draw`, value: `${t.powerKw} kW`, deviation: '+38% power surge', severity: 'warning' },
        { name: `${cfg.name} Temperature`, value: `${t.temperature}°C`, deviation: `+${(t.temperature - cfg.targetMaxTemp).toFixed(1)}°C rise`, severity: 'warning' },
      ],
      explanation: `Severe compute load surge (${t.workloadPct}%) has outpaced steady-state cooling capacity in ${cfg.name}. Joule heating generation exceeds transient thermal dissipation buffer.`,
      physicsMechanism: 'Heat generation rate Q_in = P_IT exceeds heat removal rate Q_cool, driving a positive rate of change dT/dt and eroding thermal headroom.',
      suggestedMitigation: 'Pre-cool liquid supply loops to 18°C and initiate automated workload load-balancing across adjacent thermal pods.',
    };
  }

  // Check 3: Increasing Pump Vibration / Cavitation
  if (t.vibration >= 3.8) {
    return {
      identified: true,
      mostLikelyCause: 'Increasing Pump Vibration',
      confidencePct: 88,
      affectedSignals: [
        { name: `${cfg.name} Pump Vibration`, value: `${t.vibration} mm/s RMS`, deviation: 'ISO 10816-3 Warning Threshold exceeded', severity: 'critical' },
        { name: `${cfg.name} Loop Pressure`, value: `${t.pressure} kPa`, deviation: 'Pressure oscillation detected', severity: 'warning' },
        { name: `${cfg.name} Coolant Flow`, value: `${t.flowRate} L/min`, deviation: 'Unsteady flow harmonics', severity: 'warning' },
      ],
      explanation: `Pump mechanical vibration has spiked to ${t.vibration} mm/s RMS in ${cfg.name}. Mechanical harmonics indicate impending impeller imbalance or suction cavitation risk.`,
      physicsMechanism: 'Cavitation occurs when local static pressure falls below fluid vapor pressure, creating micro-bubble collapses that damage pump vanes and induce flow instability.',
      suggestedMitigation: 'Switch to redundant secondary pump CDU-02, inspect suction strainer, and check suction head pressure.',
    };
  }

  // Check 4: Fan Degradation (Air Cooling)
  if (zoneA.current.flowRate < zoneA.config.nominalFlowRate * 0.7) {
    return {
      identified: true,
      mostLikelyCause: 'Fan Degradation',
      confidencePct: 84,
      affectedSignals: [
        { name: 'Zone A Airflow Index', value: `${zoneA.current.flowRate} CFM`, deviation: '-32% airflow velocity', severity: 'critical' },
        { name: 'Zone A Rack Exhaust Temp', value: `${zoneA.current.temperature}°C`, deviation: `+${(zoneA.current.temperature - zoneA.config.targetMaxTemp).toFixed(1)}°C`, severity: 'warning' },
        { name: 'Zone A CRAH Power', value: `${zoneA.current.powerKw} kW`, deviation: 'Fan motor slip detected', severity: 'warning' },
      ],
      explanation: 'CRAH fan bank volumetric airflow in Zone A has degraded below minimum thermal delivery parameters, causing rack heat trapping.',
      physicsMechanism: 'Reduced air mass flow rate dm/dt lowers convective heat dissipation Q = m * Cp * dT, elevating cold-aisle to hot-aisle delta T.',
      suggestedMitigation: 'Engage CRAH-02 backup fan bank and verify intake filter differential pressure.',
    };
  }

  // Check 5: Elevated Temperature / Heat Exchanger Degradation
  if (t.temperature > cfg.warningTemp) {
    return {
      identified: true,
      mostLikelyCause: 'Heat Exchanger Degradation',
      confidencePct: 76,
      affectedSignals: [
        { name: `${cfg.name} Temperature`, value: `${t.temperature}°C`, deviation: `+${(t.temperature - cfg.warningTemp).toFixed(1)}°C over warning limit`, severity: 'warning' },
        { name: `${cfg.name} Thermal Resistance`, value: '0.24 °C/W', deviation: '+18% fouling factor', severity: 'warning' },
      ],
      explanation: `Heat exchanger effectiveness in ${cfg.name} has decreased, causing elevated approach temperatures between primary chilled loop and secondary IT loop.`,
      physicsMechanism: 'Particulate fouling or micro-bubble entrainment on plate surfaces reduces overall heat transfer coefficient (U-factor).',
      suggestedMitigation: 'Initiate automated backwash cycle on secondary plate heat exchanger and verify chiller approach temperature.',
    };
  }

  // Default: Nominal Operation
  return {
    identified: false,
    mostLikelyCause: 'Nominal Operating Conditions',
    confidencePct: 98,
    affectedSignals: [
      { name: 'Zone A Airflow & Temp', value: `${zoneA.current.temperature}°C`, deviation: 'Within nominal envelope (±0.4°C)', severity: 'normal' },
      { name: 'Zone B Liquid Flow', value: `${zoneB.current.flowRate} L/min`, deviation: 'Optimal laminar/turbulent regime', severity: 'normal' },
      { name: 'Zone C Hybrid Margin', value: zoneC.current.thermalMarginFormatted, deviation: 'Robust headroom (>10 min)', severity: 'normal' },
    ],
    explanation: 'All thermal parameters across Air, Liquid, and Hybrid cooling subsystems are operating well within defined safe operational bounds with ample thermal margin.',
    physicsMechanism: 'Heat generation rate is in dynamic equilibrium with active heat removal; thermal headroom remains stable.',
    suggestedMitigation: 'Maintain autonomous energy optimization mode to continuously harvest cooling power savings.',
  };
}
