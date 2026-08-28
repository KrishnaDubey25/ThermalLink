export type RiskLevel = 'SAFE' | 'LOW' | 'MODERATE' | 'ELEVATED' | 'CRITICAL';
export type ComponentStatus = 'NORMAL' | 'WATCH' | 'DEGRADING' | 'HIGH RISK';
export type SafetyApprovalStatus = 'APPROVED' | 'BLOCKED' | 'PENDING_VALIDATION';
export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type ZoneId = 'zone-a' | 'zone-b' | 'zone-c';

export interface TelemetryPoint {
  timestamp: number;
  temperature: number; // °C
  flowRate: number; // L/min (for liquid/hybrid) or CFM * 0.1 (air)
  pressure: number; // kPa
  vibration: number; // mm/s RMS
  powerKw: number; // kW
  humidity: number; // % RH
  workloadPct: number; // % GPU/IT load
  thermalMarginSec: number; // seconds to critical limit
  thermalMarginFormatted: string; // e.g. "12m 42s"
  coolingEnergyKw: number;
  pue: number;
}

export interface ZoneConfig {
  id: ZoneId;
  name: string;
  typeLabel: 'AIR COOLING' | 'LIQUID COOLING' | 'HYBRID COOLING';
  code: string;
  description: string;
  targetMaxTemp: number; // °C
  criticalTemp: number; // °C
  warningTemp: number; // °C
  nominalFlowRate: number; // L/min
  nominalWorkload: number; // %
  crahFanSpeed?: number; // %
  cduPumpSpeed?: number; // %
  color: string;
  accentColor: string;
}

export interface ZoneState {
  config: ZoneConfig;
  current: TelemetryPoint;
  history: TelemetryPoint[]; // buffer of recent points
  riskLevel: RiskLevel;
  status: 'SAFE' | 'WARNING' | 'CRITICAL';
  statusReason: string;
  thermalHeadroomTemp: number; // °C remaining
  rateOfChange: number; // °C/min
  coolingPowerKw: number;
  itPowerKw: number;
  activeAlarmsCount: number;
}

export interface PredictionPoint {
  timeLabel: string; // 'NOW' | '+5 MIN' | '+10 MIN' | '+15 MIN' | '+30 MIN'
  timeOffsetMin: number;
  predictedTemp: number;
  predictedMarginSec: number;
  predictedMarginFormatted: string;
  lowerMarginSec: number;
  upperMarginSec: number;
  safetyLimitSec: number;
  riskLevel: RiskLevel;
}

export interface RootCauseDiagnostic {
  identified: boolean;
  mostLikelyCause: string;
  confidencePct: number;
  affectedSignals: {
    name: string;
    value: string;
    deviation: string;
    severity: 'normal' | 'warning' | 'critical';
  }[];
  explanation: string;
  physicsMechanism: string;
  suggestedMitigation: string;
}

export interface RecommendationItem {
  id: string;
  timestamp: string;
  zoneId: ZoneId;
  zoneName: string;
  title: string;
  whatHappened: string;
  why: string;
  recommendedAction: string;
  priority: PriorityLevel;
  safetyStatus: SafetyApprovalStatus;
  safetyValidationDetails: string;
  energyImpactKw: number; // positive = saves energy, negative = uses more energy
  applied: boolean;
}

export interface SafetyRule {
  id: string;
  name: string;
  parameter: string;
  hardLimit: string;
  currentValue: string;
  status: 'ENFORCED' | 'TRIPPED' | 'WARNING';
  isInterlocked: boolean;
  description: string;
}

export interface WhatIfParameters {
  itWorkload: number; // 20 - 100 %
  fanSpeed: number; // 20 - 100 %
  pumpSpeed: number; // 20 - 100 %
  coolingCapacity: number; // 40 - 120 %
  flowRate: number; // 10 - 70 L/min
}

export interface WhatIfResults {
  temperature: number;
  thermalMarginSec: number;
  thermalMarginFormatted: string;
  riskLevel: RiskLevel;
  energyConsumptionKw: number;
  pue: number;
  cop: number; // Coefficient of Performance
  safetyViolations: string[];
}

export interface MaintenanceAsset {
  id: string;
  name: string;
  type: 'PUMP' | 'FAN' | 'HEAT_EXCHANGER' | 'CDU';
  zone: string;
  healthScore: number; // 0 - 100
  status: ComponentStatus;
  vibrationRms: number; // mm/s
  operatingHours: number;
  thermalResistanceRth: number; // °C/W
  mtbfHoursRemaining: number;
  lastService: string;
  recommendedAction: string;
  degradationTrend: number[]; // 7 data points
}

export interface AlertItem {
  id: string;
  timestamp: string;
  zoneId: ZoneId;
  zoneName: string;
  severity: 'info' | 'warning' | 'critical';
  issue: string;
  rootCause: string;
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'RESOLVED';
  metrics: string;
  acknowledged: boolean;
}

export type ActionRequirementType = 'THROTTLE_REQUIRED' | 'BOOST_AVAILABLE' | 'COOLING_UP' | 'COOLING_DOWN' | 'OPTIMAL';

export interface ChipTelemetry {
  id: string;
  name: string;
  type: 'GPU' | 'CPU' | 'ACCELERATOR' | 'ASIC';
  dieTemp: number; // °C
  hotspotTemp: number; // °C
  maxSafeTemp: number; // °C
  powerWatts: number; // W
  tdpWatts: number; // W
  utilizationPct: number; // %
  clockMhz: number;
  coolantFlowLpm?: number;
  fanAirflowCfm?: number;
  thermalMarginSec: number;
  thermalMarginFormatted: string;
  status: 'OPTIMAL' | 'HOTSPOT' | 'OVERCOOLED' | 'THROTTLED' | 'CRITICAL';
  actionRequirement: {
    type: ActionRequirementType;
    label: string;
    deltaWorkloadPct: number;
    reason: string;
  };
}

export interface ServerNodeTelemetry {
  id: string;
  name: string;
  zoneId: ZoneId;
  rackId: string;
  uPosition: string;
  chassisInletTemp: number; // °C
  chassisExhaustTemp: number; // °C
  chassisDeltaT: number; // °C
  avgDieTemp: number; // °C
  maxDieTemp: number; // °C
  totalPowerKw: number; // kW
  workloadPct: number; // %
  coolingControlPct: number; // Valve open % or fan speed %
  flowRateLpm: number; // L/min (or CFM for air)
  thermalMarginSec: number;
  thermalMarginFormatted: string;
  status: 'OPTIMAL' | 'WARN_HOTSPOT' | 'OVERCOOLED' | 'THROTTLED' | 'CRITICAL_LIMIT';
  chips: ChipTelemetry[];
  actionRequirement: {
    type: ActionRequirementType;
    label: string; // e.g. "Throttle Required (-20% Load)" or "Boost Available (+15% Headroom)"
    shortSummary: string;
    deltaWorkloadPct: number;
    deltaCoolingPct: number;
    reason: string;
    urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  };
  manualWorkloadOffsetPct: number; // user override
  manualCoolingOffsetPct: number; // user override
}

export type DemoScenarioId = 
  | 'normal'
  | 'low_flow'
  | 'high_workload'
  | 'pump_vibration'
  | 'fan_degradation'
  | 'overcooling_waste'
  | 'safety_blocked';

export interface DemoScenario {
  id: DemoScenarioId;
  label: string;
  shortDescription: string;
  badge: string;
  icon: string;
}
