import { SafetyRule, SafetyApprovalStatus, ZoneState } from '../types';

export interface SafetyValidationResult {
  status: SafetyApprovalStatus;
  isApproved: boolean;
  blockedReason: string | null;
  violatedRules: SafetyRule[];
  safetyEnvelopeMargin: number; // % margin remaining
}

export const DATA_CENTRE_SAFETY_RULES: SafetyRule[] = [
  {
    id: 'RULE-DIE-MAX',
    name: 'Maximum Component Junction Temp',
    parameter: 'Die Junction T_j',
    hardLimit: '≤ 82.0 °C',
    currentValue: '54.2 °C',
    status: 'ENFORCED',
    isInterlocked: true,
    description: 'ASHRAE TC 9.9 thermal limit preventing silicon degradation and thermal shutdown.',
  },
  {
    id: 'RULE-FLOW-MIN',
    name: 'Minimum Liquid Coolant Velocity',
    parameter: 'Coolant Flow Rate',
    hardLimit: '≥ 15.0 L/min',
    currentValue: '42.5 L/min',
    status: 'ENFORCED',
    isInterlocked: true,
    description: 'Prevents laminar stagnation and localized nucleate boiling in microchannel cold plates.',
  },
  {
    id: 'RULE-PRESS-MAX',
    name: 'Maximum CDU Loop Pressure',
    parameter: 'Coolant Loop Pressure',
    hardLimit: '≤ 320.0 kPa',
    currentValue: '218.0 kPa',
    status: 'ENFORCED',
    isInterlocked: true,
    description: 'ASME B31.3 quick-disconnect burst and leak safety containment limit.',
  },
  {
    id: 'RULE-VIB-MAX',
    name: 'Pump Vibration Hard Limit',
    parameter: 'Vibration RMS',
    hardLimit: '≤ 4.5 mm/s',
    currentValue: '1.2 mm/s',
    status: 'ENFORCED',
    isInterlocked: true,
    description: 'ISO 10816-3 mechanical vibration limit protecting pump bearings and seals.',
  },
  {
    id: 'RULE-MARGIN-MIN',
    name: 'Minimum Safe Thermal Headroom',
    parameter: 'Thermal Margin Time',
    hardLimit: '≥ 03m 00s (180s)',
    currentValue: '12m 42s',
    status: 'ENFORCED',
    isInterlocked: true,
    description: 'Guarantees sufficient operator intervention window before thermal runaway.',
  },
  {
    id: 'RULE-RAMP-MAX',
    name: 'Maximum Thermal Slew Rate',
    parameter: 'dT/dt Rate',
    hardLimit: '≤ 3.0 °C/min',
    currentValue: '+0.4 °C/min',
    status: 'ENFORCED',
    isInterlocked: false,
    description: 'Prevents thermal shock delamination across heterogeneous packaging materials.',
  },
];

/**
 * Validates a proposed action or setpoint change against hard safety rules
 */
export function validateActionAgainstSafetyLayer(
  proposedAction: {
    targetParameter: 'FLOW_RATE' | 'FAN_SPEED' | 'PUMP_SPEED' | 'TEMPERATURE_SETPOINT' | 'ENERGY_THROTTLE';
    targetValue: number;
    description: string;
  },
  zoneState: ZoneState
): SafetyValidationResult {
  const violatedRules: SafetyRule[] = [];
  let blockedReason: string | null = null;

  // Case 1: Proposed flow reduction below minimum safety floor
  if (proposedAction.targetParameter === 'FLOW_RATE' && proposedAction.targetValue < 15.0) {
    const rule = DATA_CENTRE_SAFETY_RULES.find(r => r.id === 'RULE-FLOW-MIN')!;
    violatedRules.push({ ...rule, currentValue: `${proposedAction.targetValue} L/min`, status: 'TRIPPED' });
    blockedReason = `ACTION BLOCKED BY SAFETY LAYER: Proposed flow rate (${proposedAction.targetValue} L/min) violates hard minimum velocity limit (≥ 15.0 L/min). Flow reduction would risk localized hot-spot boiling.`;
  }

  // Case 2: Extreme energy throttle while thermal margin is low
  if (proposedAction.targetParameter === 'ENERGY_THROTTLE' && zoneState.current.thermalMarginSec < 360) {
    const rule = DATA_CENTRE_SAFETY_RULES.find(r => r.id === 'RULE-MARGIN-MIN')!;
    violatedRules.push({ ...rule, currentValue: zoneState.current.thermalMarginFormatted, status: 'TRIPPED' });
    blockedReason = `ACTION BLOCKED BY SAFETY LAYER: Cooling power reduction is prohibited when current thermal margin (${zoneState.current.thermalMarginFormatted}) is below the mandatory safety threshold (06m 00s).`;
  }

  // Case 3: Temperature setpoint increase while active vibration/fault exists
  if (proposedAction.targetParameter === 'TEMPERATURE_SETPOINT' && zoneState.current.vibration > 3.5) {
    const rule = DATA_CENTRE_SAFETY_RULES.find(r => r.id === 'RULE-VIB-MAX')!;
    violatedRules.push({ ...rule, currentValue: `${zoneState.current.vibration} mm/s`, status: 'TRIPPED' });
    blockedReason = `ACTION BLOCKED BY SAFETY LAYER: Setpoint elevation is blocked while Pump Vibration (${zoneState.current.vibration} mm/s) is in abnormal mechanical state.`;
  }

  // Case 4: Slew rate or temperature limit violation
  if (zoneState.current.temperature >= 65.0 && proposedAction.targetValue > zoneState.current.temperature) {
    const rule = DATA_CENTRE_SAFETY_RULES.find(r => r.id === 'RULE-DIE-MAX')!;
    violatedRules.push({ ...rule, currentValue: `${zoneState.current.temperature}°C`, status: 'TRIPPED' });
    blockedReason = `ACTION BLOCKED BY SAFETY LAYER: Action would increase temperature beyond the absolute max die safety threshold.`;
  }

  const isApproved = violatedRules.length === 0;

  return {
    status: isApproved ? 'APPROVED' : 'BLOCKED',
    isApproved,
    blockedReason,
    violatedRules,
    safetyEnvelopeMargin: isApproved ? 86 : 12,
  };
}
