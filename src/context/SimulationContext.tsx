import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { 
  ZoneState, 
  ZoneId, 
  TelemetryPoint, 
  DemoScenarioId, 
  AlertItem, 
  WhatIfParameters, 
  WhatIfResults,
  RootCauseDiagnostic,
  RecommendationItem,
  SafetyRule,
  MaintenanceAsset,
  PredictionPoint,
  ZoneConfig,
  ServerNodeTelemetry
} from '../types';
import { simulateZoneTelemetry, calculateWhatIf, formatMarginTime } from '../engine/thermalPhysics';
import { analyzeRootCause } from '../engine/rootCauseEngine';
import { generateRecommendations } from '../engine/recommendationEngine';
import { calculateForecastTrajectory } from '../engine/predictionEngine';
import { calculateMaintenanceAssets } from '../engine/maintenanceEngine';
import { DATA_CENTRE_SAFETY_RULES, validateActionAgainstSafetyLayer } from '../engine/safetyEngine';
import { getInitialServerFleet, stepServerFleetPhysics } from '../engine/serverChipEngine';

export interface SimulationContextType {
  // Global simulation states
  isRunning: boolean;
  tickSpeed: number; // 1x, 2x, 5x
  activeScenario: DemoScenarioId;
  tickCount: number;
  lastUpdated: Date;
  overallThermalHealthPct: number;
  overallRiskLevel: 'SAFE' | 'LOW' | 'MODERATE' | 'ELEVATED' | 'CRITICAL';
  overallThermalMarginFormatted: string;
  overallThermalMarginSec: number;
  totalDataCenterPowerKw: number;
  averagePue: number;

  // Zone states
  zones: Record<ZoneId, ZoneState>;
  selectedZoneId: ZoneId;
  setSelectedZoneId: (id: ZoneId) => void;

  // Server & Chip Fleet
  serverFleet: ServerNodeTelemetry[];
  selectedServerId: string | null;
  setSelectedServerId: (id: string | null) => void;
  adjustServerWorkload: (serverId: string, deltaPct: number) => void;
  adjustServerCooling: (serverId: string, deltaPct: number) => void;
  autoBalanceFleet: (zoneId?: ZoneId) => { updatedCount: number; message: string };

  // Intelligence layers
  rootCause: RootCauseDiagnostic;
  recommendations: RecommendationItem[];
  safetyRules: SafetyRule[];
  maintenanceAssets: MaintenanceAsset[];
  alerts: AlertItem[];
  activeAlertsCount: number;
  forecasts: Record<ZoneId, PredictionPoint[]>;

  // What-if sandbox
  whatIfParams: WhatIfParameters;
  setWhatIfParams: React.Dispatch<React.SetStateAction<WhatIfParameters>>;
  whatIfResults: WhatIfResults;

  // Actions & Controls
  startSimulation: () => void;
  pauseSimulation: () => void;
  toggleSimulation: () => void;
  setTickSpeed: (speed: number) => void;
  resetSimulation: () => void;
  triggerScenario: (scenario: DemoScenarioId) => void;
  acknowledgeAlert: (id: string) => void;
  resolveAlert: (id: string) => void;
  clearAllAlerts: () => void;
  applyRecommendation: (id: string) => { success: boolean; message: string };
  hardwareMode: boolean; // simulated vs mock ESP32 gateway
  toggleHardwareMode: () => void;
}

const ZONE_CONFIGS: Record<ZoneId, ZoneConfig> = {
  'zone-a': {
    id: 'zone-a',
    name: 'Zone A — Air Cooling',
    typeLabel: 'AIR COOLING',
    code: 'CRAH-ROW-01',
    description: 'Hot/Cold aisle containment with Computer Room Air Handlers (CRAH) and variable EC fans.',
    targetMaxTemp: 28.0,
    warningTemp: 32.0,
    criticalTemp: 38.0,
    nominalFlowRate: 48.0, // Airflow velocity index CFM
    nominalWorkload: 65,
    crahFanSpeed: 70,
    color: 'emerald',
    accentColor: '#10b981',
  },
  'zone-b': {
    id: 'zone-b',
    name: 'Zone B — Direct Liquid Cooling',
    typeLabel: 'LIQUID COOLING',
    code: 'CDU-DLC-02',
    description: 'Direct-to-chip microchannel cold plates with circulating PG25 coolant and in-rack CDU.',
    targetMaxTemp: 45.0,
    warningTemp: 55.0,
    criticalTemp: 68.0,
    nominalFlowRate: 42.5, // L/min
    nominalWorkload: 72,
    cduPumpSpeed: 75,
    color: 'cyan',
    accentColor: '#06b6d4',
  },
  'zone-c': {
    id: 'zone-c',
    name: 'Zone C — Hybrid Cooling',
    typeLabel: 'HYBRID COOLING',
    code: 'RDHx-HYB-03',
    description: 'Dual-path Rear Door Heat Exchanger (RDHx) combining active liquid coil and server fans.',
    targetMaxTemp: 35.0,
    warningTemp: 44.0,
    criticalTemp: 54.0,
    nominalFlowRate: 36.0, // L/min
    nominalWorkload: 60,
    cduPumpSpeed: 65,
    crahFanSpeed: 60,
    color: 'blue',
    accentColor: '#3b82f6',
  },
};

const initialInitialPoint = (config: ZoneConfig, baseTemp: number, baseFlow: number, basePress: number, baseVib: number, basePwr: number, baseMarginSec: number): TelemetryPoint => ({
  timestamp: Date.now(),
  temperature: baseTemp,
  flowRate: baseFlow,
  pressure: basePress,
  vibration: baseVib,
  powerKw: basePwr,
  humidity: 48.2,
  workloadPct: config.nominalWorkload,
  thermalMarginSec: baseMarginSec,
  thermalMarginFormatted: formatMarginTime(baseMarginSec),
  coolingEnergyKw: 1.85,
  pue: 1.18,
});

function generateInitialHistory(point: TelemetryPoint): TelemetryPoint[] {
  const history: TelemetryPoint[] = [];
  const now = Date.now();
  for (let i = 25; i >= 0; i--) {
    const t = now - i * 3000;
    const noise = (Math.random() - 0.5) * 0.3;
    history.push({
      ...point,
      timestamp: t,
      temperature: Number((point.temperature + noise).toFixed(2)),
      flowRate: Number((point.flowRate + (Math.random() - 0.5) * 0.8).toFixed(1)),
      powerKw: Number((point.powerKw + (Math.random() - 0.5) * 0.2).toFixed(2)),
    });
  }
  return history;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

export const SimulationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [tickSpeed, setTickSpeed] = useState<number>(1);
  const [activeScenario, setActiveScenario] = useState<DemoScenarioId>('normal');
  const [tickCount, setTickCount] = useState<number>(0);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId>('zone-b');
  const [hardwareMode, setHardwareMode] = useState<boolean>(false);
  const [serverFleet, setServerFleet] = useState<ServerNodeTelemetry[]>(() => getInitialServerFleet());
  const [selectedServerId, setSelectedServerId] = useState<string | null>(null);

  // Zone States Initialization
  const [zones, setZones] = useState<Record<ZoneId, ZoneState>>(() => {
    const zaInit = initialInitialPoint(ZONE_CONFIGS['zone-a'], 27.8, 48.0, 101.3, 0.8, 4.2, 820);
    const zbInit = initialInitialPoint(ZONE_CONFIGS['zone-b'], 38.6, 42.5, 218.0, 1.4, 6.8, 762);
    const zcInit = initialInitialPoint(ZONE_CONFIGS['zone-c'], 31.2, 36.0, 182.0, 1.1, 5.4, 910);

    return {
      'zone-a': {
        config: ZONE_CONFIGS['zone-a'],
        current: zaInit,
        history: generateInitialHistory(zaInit),
        riskLevel: 'SAFE',
        status: 'SAFE',
        statusReason: 'Nominal CRAH operation',
        thermalHeadroomTemp: 10.2,
        rateOfChange: +0.02,
        coolingPowerKw: 1.8,
        itPowerKw: 2.4,
        activeAlarmsCount: 0,
      },
      'zone-b': {
        config: ZONE_CONFIGS['zone-b'],
        current: zbInit,
        history: generateInitialHistory(zbInit),
        riskLevel: 'LOW',
        status: 'SAFE',
        statusReason: 'Direct Liquid Cooling active',
        thermalHeadroomTemp: 29.4,
        rateOfChange: +0.04,
        coolingPowerKw: 2.1,
        itPowerKw: 4.7,
        activeAlarmsCount: 0,
      },
      'zone-c': {
        config: ZONE_CONFIGS['zone-c'],
        current: zcInit,
        history: generateInitialHistory(zcInit),
        riskLevel: 'SAFE',
        status: 'SAFE',
        statusReason: 'RDHx Hybrid balanced',
        thermalHeadroomTemp: 22.8,
        rateOfChange: -0.01,
        coolingPowerKw: 1.6,
        itPowerKw: 3.8,
        activeAlarmsCount: 0,
      },
    };
  });

  // What-If Sandbox Parameters
  const [whatIfParams, setWhatIfParams] = useState<WhatIfParameters>({
    itWorkload: 65,
    fanSpeed: 70,
    pumpSpeed: 75,
    coolingCapacity: 100,
    flowRate: 42.5,
  });

  const whatIfResults = useMemo(() => calculateWhatIf(whatIfParams), [whatIfParams]);

  // Alerts State
  const [alerts, setAlerts] = useState<AlertItem[]>([
    {
      id: 'ALT-101',
      timestamp: '13:35:12',
      zoneId: 'zone-b',
      zoneName: 'Zone B — Direct Liquid',
      severity: 'info',
      issue: 'Thermal Model Baseline Calibrated',
      rootCause: 'Continuous Physics-Informed Estimator online',
      status: 'ACTIVE',
      metrics: 'Flow 42.5 L/min | Margin 12m 42s',
      acknowledged: false,
    },
  ]);

  // Scenario Targets
  const getScenarioModifiers = useCallback((scenario: DemoScenarioId) => {
    switch (scenario) {
      case 'low_flow':
        return {
          workloadTarget: { 'zone-a': 65, 'zone-b': 78, 'zone-c': 62 },
          flowModifier: { 'zone-a': 1.0, 'zone-b': 0.38, 'zone-c': 0.65 }, // severe liquid flow drop
          vibrationModifier: { 'zone-a': 1.0, 'zone-b': 1.8, 'zone-c': 1.1 },
          fanDegradation: { 'zone-a': 0.0, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
      case 'high_workload':
        return {
          workloadTarget: { 'zone-a': 92, 'zone-b': 96, 'zone-c': 88 },
          flowModifier: { 'zone-a': 1.0, 'zone-b': 1.0, 'zone-c': 1.0 },
          vibrationModifier: { 'zone-a': 1.1, 'zone-b': 1.2, 'zone-c': 1.0 },
          fanDegradation: { 'zone-a': 0.0, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
      case 'pump_vibration':
        return {
          workloadTarget: { 'zone-a': 65, 'zone-b': 70, 'zone-c': 60 },
          flowModifier: { 'zone-a': 1.0, 'zone-b': 0.75, 'zone-c': 0.9 },
          vibrationModifier: { 'zone-a': 1.0, 'zone-b': 3.2, 'zone-c': 1.3 }, // ISO limit exceeded
          fanDegradation: { 'zone-a': 0.0, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
      case 'fan_degradation':
        return {
          workloadTarget: { 'zone-a': 75, 'zone-b': 68, 'zone-c': 60 },
          flowModifier: { 'zone-a': 0.45, 'zone-b': 1.0, 'zone-c': 0.9 }, // CFM drops
          vibrationModifier: { 'zone-a': 2.2, 'zone-b': 1.0, 'zone-c': 1.0 },
          fanDegradation: { 'zone-a': 0.55, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
      case 'overcooling_waste':
        return {
          workloadTarget: { 'zone-a': 35, 'zone-b': 30, 'zone-c': 32 },
          flowModifier: { 'zone-a': 1.2, 'zone-b': 1.3, 'zone-c': 1.2 }, // running 100% cooling for tiny load
          vibrationModifier: { 'zone-a': 0.8, 'zone-b': 0.9, 'zone-c': 0.8 },
          fanDegradation: { 'zone-a': 0.0, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
      case 'safety_blocked':
        return {
          workloadTarget: { 'zone-a': 80, 'zone-b': 85, 'zone-c': 75 },
          flowModifier: { 'zone-a': 1.0, 'zone-b': 0.32, 'zone-c': 0.5 },
          vibrationModifier: { 'zone-a': 1.0, 'zone-b': 2.8, 'zone-c': 1.0 },
          fanDegradation: { 'zone-a': 0.0, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
      case 'normal':
      default:
        return {
          workloadTarget: { 'zone-a': 65, 'zone-b': 70, 'zone-c': 60 },
          flowModifier: { 'zone-a': 1.0, 'zone-b': 1.0, 'zone-c': 1.0 },
          vibrationModifier: { 'zone-a': 1.0, 'zone-b': 1.0, 'zone-c': 1.0 },
          fanDegradation: { 'zone-a': 0.0, 'zone-b': 0.0, 'zone-c': 0.0 },
        };
    }
  }, []);

  // Main Simulation Loop
  useEffect(() => {
    if (!isRunning) return;

    const intervalMs = Math.round(2000 / tickSpeed);
    const interval = setInterval(() => {
      setTickCount((prev) => prev + 1);
      setLastUpdated(new Date());

      const modifiers = getScenarioModifiers(activeScenario);

      setZones((prevZones) => {
        const nextZones = { ...prevZones };
        const zoneIds: ZoneId[] = ['zone-a', 'zone-b', 'zone-c'];

        for (const zid of zoneIds) {
          const zState = prevZones[zid];
          const cfg = zState.config;
          const { telemetry, dTdt, riskLevel } = simulateZoneTelemetry(
            cfg,
            zState.current,
            modifiers.workloadTarget[zid],
            modifiers.flowModifier[zid],
            modifiers.vibrationModifier[zid],
            modifiers.fanDegradation[zid],
            true
          );

          const newHistory = [...zState.history.slice(-35), telemetry];
          const status = riskLevel === 'CRITICAL' ? 'CRITICAL' : riskLevel === 'ELEVATED' || riskLevel === 'MODERATE' ? 'WARNING' : 'SAFE';
          const headroom = Math.max(0, cfg.criticalTemp - telemetry.temperature);

          nextZones[zid] = {
            ...zState,
            current: telemetry,
            history: newHistory,
            riskLevel,
            status,
            statusReason: riskLevel === 'CRITICAL' ? 'Critical Thermal Margin Loss' : riskLevel === 'ELEVATED' ? 'Declining Headroom' : 'Nominal Operational State',
            thermalHeadroomTemp: Number(headroom.toFixed(1)),
            rateOfChange: dTdt,
            coolingPowerKw: telemetry.coolingEnergyKw,
            itPowerKw: Number((telemetry.powerKw - telemetry.coolingEnergyKw).toFixed(2)),
          };
        }

        // Advance granular physics for all servers & chips
        setServerFleet((prevFleet) => stepServerFleetPhysics(prevFleet, nextZones, activeScenario));

        return nextZones;
      });
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isRunning, tickSpeed, activeScenario, getScenarioModifiers]);

  // Derived Multi-Zone Intelligence
  const rootCause = useMemo(() => {
    return analyzeRootCause(zones['zone-a'], zones['zone-b'], zones['zone-c']);
  }, [zones]);

  const recommendations = useMemo(() => {
    return generateRecommendations(zones['zone-a'], zones['zone-b'], zones['zone-c']);
  }, [zones]);

  const maintenanceAssets = useMemo(() => {
    return calculateMaintenanceAssets(zones['zone-a'], zones['zone-b'], zones['zone-c']);
  }, [zones]);

  const forecasts = useMemo(() => {
    return {
      'zone-a': calculateForecastTrajectory(zones['zone-a']),
      'zone-b': calculateForecastTrajectory(zones['zone-b']),
      'zone-c': calculateForecastTrajectory(zones['zone-c']),
    };
  }, [zones]);

  // Overall Health Calculation
  const overallThermalMarginSec = useMemo(() => {
    const margins = (Object.values(zones) as ZoneState[]).map((z) => z.current.thermalMarginSec);
    return Math.min(...margins);
  }, [zones]);

  const overallThermalMarginFormatted = useMemo(() => {
    return formatMarginTime(overallThermalMarginSec);
  }, [overallThermalMarginSec]);

  const overallRiskLevel = useMemo(() => {
    const risks = (Object.values(zones) as ZoneState[]).map((z) => z.riskLevel);
    if (risks.includes('CRITICAL')) return 'CRITICAL';
    if (risks.includes('ELEVATED')) return 'ELEVATED';
    if (risks.includes('MODERATE')) return 'MODERATE';
    if (risks.includes('LOW')) return 'LOW';
    return 'SAFE';
  }, [zones]);

  const overallThermalHealthPct = useMemo(() => {
    // Dynamic score calculated from individual zone headroom, vibration, and margin
    const zList = Object.values(zones) as ZoneState[];
    let totalScore = 0;
    for (const z of zList) {
      const marginScore = Math.min(100, (z.current.thermalMarginSec / 720) * 100);
      const tempScore = Math.max(0, 100 - ((z.current.temperature / z.config.criticalTemp) * 100));
      const vibScore = Math.max(0, 100 - (z.current.vibration / 4.5) * 100);
      const zoneComposite = marginScore * 0.5 + tempScore * 0.3 + vibScore * 0.2;
      totalScore += zoneComposite;
    }
    return Math.max(12, Math.min(99, Math.round(totalScore / zList.length)));
  }, [zones]);

  const totalDataCenterPowerKw = useMemo(() => {
    return Number((Object.values(zones) as ZoneState[]).reduce((acc, z) => acc + z.current.powerKw, 0).toFixed(2));
  }, [zones]);

  const averagePue = useMemo(() => {
    const pues = (Object.values(zones) as ZoneState[]).map((z) => z.current.pue);
    return Number((pues.reduce((a, b) => a + b, 0) / pues.length).toFixed(3));
  }, [zones]);

  // Synchronize alerts with anomalies
  useEffect(() => {
    const zb = zones['zone-b'];
    const za = zones['zone-a'];
    const timeStr = new Date().toLocaleTimeString();

    if (zb.current.flowRate < 25 && !alerts.some((a) => a.issue.includes('Low Flow') && a.status === 'ACTIVE')) {
      setAlerts((prev) => [
        {
          id: `ALT-FLOW-${Date.now()}`,
          timestamp: timeStr,
          zoneId: 'zone-b',
          zoneName: zb.config.name,
          severity: 'critical',
          issue: 'Liquid Coolant Flow Drop (Below Safety Threshold)',
          rootCause: 'CDU Secondary loop restriction or pump slip',
          status: 'ACTIVE',
          metrics: `Flow: ${zb.current.flowRate} L/min (Nominal: 42.5 L/min)`,
          acknowledged: false,
        },
        ...prev.slice(0, 15),
      ]);
    }

    if (zb.current.vibration >= 3.8 && !alerts.some((a) => a.issue.includes('Vibration') && a.status === 'ACTIVE')) {
      setAlerts((prev) => [
        {
          id: `ALT-VIB-${Date.now()}`,
          timestamp: timeStr,
          zoneId: 'zone-b',
          zoneName: zb.config.name,
          severity: 'warning',
          issue: 'CDU Circulating Pump Vibration Spike',
          rootCause: 'ISO 10816-3 Warning threshold breached (>3.5 mm/s)',
          status: 'ACTIVE',
          metrics: `Vibration: ${zb.current.vibration} mm/s RMS`,
          acknowledged: false,
        },
        ...prev.slice(0, 15),
      ]);
    }

    if (za.current.flowRate < 28 && !alerts.some((a) => a.issue.includes('Fan Degradation') && a.status === 'ACTIVE')) {
      setAlerts((prev) => [
        {
          id: `ALT-FAN-${Date.now()}`,
          timestamp: timeStr,
          zoneId: 'zone-a',
          zoneName: za.config.name,
          severity: 'warning',
          issue: 'CRAH EC Fan Airflow Velocity Degradation',
          rootCause: 'Intake plenum flow restriction or EC driver derate',
          status: 'ACTIVE',
          metrics: `Airflow: ${za.current.flowRate} CFM index`,
          acknowledged: false,
        },
        ...prev.slice(0, 15),
      ]);
    }
  }, [zones, alerts]);

  // Actions
  const startSimulation = () => setIsRunning(true);
  const pauseSimulation = () => setIsRunning(false);
  const toggleSimulation = () => setIsRunning((p) => !p);

  const resetSimulation = () => {
    setActiveScenario('normal');
    setIsRunning(true);
    setTickSpeed(1);
    setServerFleet(getInitialServerFleet());
    setSelectedServerId(null);
    setWhatIfParams({
      itWorkload: 65,
      fanSpeed: 70,
      pumpSpeed: 75,
      coolingCapacity: 100,
      flowRate: 42.5,
    });
  };

  const adjustServerWorkload = (serverId: string, deltaPct: number) => {
    setServerFleet((prev) =>
      prev.map((s) => {
        if (s.id !== serverId) return s;
        const newOffset = Math.max(-50, Math.min(50, s.manualWorkloadOffsetPct + deltaPct));
        return {
          ...s,
          manualWorkloadOffsetPct: newOffset,
        };
      })
    );
  };

  const adjustServerCooling = (serverId: string, deltaPct: number) => {
    setServerFleet((prev) =>
      prev.map((s) => {
        if (s.id !== serverId) return s;
        const newOffset = Math.max(-30, Math.min(30, s.manualCoolingOffsetPct + deltaPct));
        return {
          ...s,
          manualCoolingOffsetPct: newOffset,
        };
      })
    );
  };

  const autoBalanceFleet = (targetZoneId?: ZoneId): { updatedCount: number; message: string } => {
    let throttledCount = 0;
    let boostedCount = 0;

    setServerFleet((prev) =>
      prev.map((s) => {
        if (targetZoneId && s.zoneId !== targetZoneId) return s;

        // If server needs workload reduction (Throttle required)
        if (s.actionRequirement.type === 'THROTTLE_REQUIRED') {
          throttledCount++;
          return {
            ...s,
            manualWorkloadOffsetPct: -20,
            manualCoolingOffsetPct: +15,
          };
        }
        // If server is overcooled with high headroom (Boost available)
        else if (s.actionRequirement.type === 'BOOST_AVAILABLE') {
          boostedCount++;
          return {
            ...s,
            manualWorkloadOffsetPct: +20,
            manualCoolingOffsetPct: -10,
          };
        }
        return s;
      })
    );

    return {
      updatedCount: throttledCount + boostedCount,
      message: `Dynamic Load Balancing Applied: Throttled ${throttledCount} high-risk nodes and scaled up ${boostedCount} headroom nodes.`,
    };
  };

  const triggerScenario = (scenario: DemoScenarioId) => {
    setActiveScenario(scenario);
  };

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true, status: 'ACKNOWLEDGED' } : a)));
  };

  const resolveAlert = (id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, resolved: true, status: 'RESOLVED' } : a)));
  };

  const clearAllAlerts = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, status: 'RESOLVED' })));
  };

  const applyRecommendation = (id: string): { success: boolean; message: string } => {
    const rec = recommendations.find((r) => r.id === id);
    if (!rec) return { success: false, message: 'Recommendation not found.' };

    if (rec.safetyStatus === 'BLOCKED') {
      return {
        success: false,
        message: `ACTION BLOCKED BY SAFETY LAYER: ${rec.safetyValidationDetails}`,
      };
    }

    // Apply beneficial fix -> restores nominal or optimizes
    setActiveScenario('normal');
    return {
      success: true,
      message: `Controlled Testbed Action Executed: ${rec.recommendedAction}. Dynamic setpoint updated safely.`,
    };
  };

  const toggleHardwareMode = () => setHardwareMode((p) => !p);

  const activeAlertsCount = useMemo(() => alerts.filter((a) => a.status === 'ACTIVE').length, [alerts]);

  return (
    <SimulationContext.Provider
      value={{
        isRunning,
        tickSpeed,
        activeScenario,
        tickCount,
        lastUpdated,
        overallThermalHealthPct,
        overallRiskLevel,
        overallThermalMarginFormatted,
        overallThermalMarginSec,
        totalDataCenterPowerKw,
        averagePue,
        zones,
        selectedZoneId,
        setSelectedZoneId,
        serverFleet,
        selectedServerId,
        setSelectedServerId,
        adjustServerWorkload,
        adjustServerCooling,
        autoBalanceFleet,
        rootCause,
        recommendations,
        safetyRules: DATA_CENTRE_SAFETY_RULES,
        maintenanceAssets,
        alerts,
        activeAlertsCount,
        forecasts,
        whatIfParams,
        setWhatIfParams,
        whatIfResults,
        startSimulation,
        pauseSimulation,
        toggleSimulation,
        setTickSpeed,
        resetSimulation,
        triggerScenario,
        acknowledgeAlert,
        resolveAlert,
        clearAllAlerts,
        applyRecommendation,
        hardwareMode,
        toggleHardwareMode,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
};

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return context;
};
