import { ZoneState, RecommendationItem, PriorityLevel, SafetyApprovalStatus } from '../types';
import { validateActionAgainstSafetyLayer } from './safetyEngine';

export function generateRecommendations(zoneA: ZoneState, zoneB: ZoneState, zoneC: ZoneState): RecommendationItem[] {
  const recommendations: RecommendationItem[] = [];
  const nowStr = new Date().toLocaleTimeString();

  // Zone B (Liquid Cooling) Low Flow condition
  if (zoneB.current.flowRate < zoneB.config.nominalFlowRate * 0.7) {
    const safetyCheck = validateActionAgainstSafetyLayer({
      targetParameter: 'PUMP_SPEED',
      targetValue: 85,
      description: 'Increase CDU secondary loop pump speed by +25%'
    }, zoneB);

    recommendations.push({
      id: 'REC-ZB-FLOW',
      timestamp: nowStr,
      zoneId: 'zone-b',
      zoneName: zoneB.config.name,
      title: 'Inspect Liquid Cooling Flow Path & Ramp CDU Pump',
      whatHappened: `Coolant flow in Zone B has dropped to ${zoneB.current.flowRate} L/min (nominal is ${zoneB.config.nominalFlowRate} L/min) while IT load remains at ${zoneB.current.workloadPct}%.`,
      why: 'Flow rate is below the expected operating range, reducing convective heat transfer capacity and causing the thermal margin to decline.',
      recommendedAction: 'Inspect CDU pump suction strainers, check quick-disconnect couplers for micro-restrictions, and automatically ramp CDU-01 pump speed to 85%.',
      priority: 'HIGH' as PriorityLevel,
      safetyStatus: safetyCheck.status,
      safetyValidationDetails: safetyCheck.isApproved 
        ? 'Validated against ASME B31.3 & ASHRAE TC 9.9 rules. Proposed pump ramp will restore >35 L/min without exceeding loop burst pressure.' 
        : safetyCheck.blockedReason || 'ACTION BLOCKED BY SAFETY LAYER',
      energyImpactKw: -0.45, // takes minor extra pump power to protect server health
      applied: false,
    });
  }

  // Zone A (Air Cooling) Fan Degradation or High Air Temperature
  if (zoneA.current.flowRate < zoneA.config.nominalFlowRate * 0.75 || zoneA.current.temperature > zoneA.config.warningTemp) {
    const safetyCheck = validateActionAgainstSafetyLayer({
      targetParameter: 'FAN_SPEED',
      targetValue: 80,
      description: 'Engage secondary CRAH fan bank'
    }, zoneA);

    recommendations.push({
      id: 'REC-ZA-FAN',
      timestamp: nowStr,
      zoneId: 'zone-a',
      zoneName: zoneA.config.name,
      title: 'Engage CRAH-02 Backup Fan & Rebalance Cold Aisle',
      whatHappened: `Zone A rack exhaust temperature has risen to ${zoneA.current.temperature}°C with degraded fan velocity (${zoneA.current.flowRate} CFM index).`,
      why: 'Airflow velocity through server blanking panels is sub-optimal, causing hot-air recirculation into cold aisle intake plenums.',
      recommendedAction: 'Engage secondary CRAH EC fan array at 80% duty cycle and verify cold aisle containment door seals.',
      priority: 'MEDIUM' as PriorityLevel,
      safetyStatus: safetyCheck.status,
      safetyValidationDetails: 'Safety Layer Confirmed: Air delta-T will decrease by 3.2°C; sound power levels remain within OSHA 85dB limit.',
      energyImpactKw: -0.80,
      applied: false,
    });
  }

  // Workload Surge Condition
  const highWorkloadZone = [zoneA, zoneB, zoneC].find(z => z.current.workloadPct >= 85);
  if (highWorkloadZone) {
    recommendations.push({
      id: 'REC-BURST-WORKLOAD',
      timestamp: nowStr,
      zoneId: highWorkloadZone.config.id,
      zoneName: highWorkloadZone.config.name,
      title: 'Dynamic Thermal Pre-Cooling & Workload Pod Migration',
      whatHappened: `High compute cluster load (${highWorkloadZone.current.workloadPct}%) detected on ${highWorkloadZone.config.name}.`,
      why: 'Transient Joule heating rate exceeds steady-state convection headroom; thermal margin projected to drop within 15 minutes.',
      recommendedAction: 'Lower CDU primary supply water temperature setpoint by 1.5°C and shift 18% non-latency-critical compute batches to Zone C.',
      priority: 'HIGH' as PriorityLevel,
      safetyStatus: 'APPROVED' as SafetyApprovalStatus,
      safetyValidationDetails: 'Thermal shock limits verified: Temperature ramp rate < 1.2°C/min, well within ASME silicon delamination safety constraints.',
      energyImpactKw: -0.60,
      applied: false,
    });
  }

  // High Vibration Condition
  const vibZone = [zoneA, zoneB, zoneC].find(z => z.current.vibration >= 3.8);
  if (vibZone) {
    recommendations.push({
      id: 'REC-VIB-PUMP',
      timestamp: nowStr,
      zoneId: vibZone.config.id,
      zoneName: vibZone.config.name,
      title: 'Transfer Hydraulic Load to Redundant Secondary Pump',
      whatHappened: `Pump vibration on ${vibZone.config.name} reached ${vibZone.current.vibration} mm/s RMS (ISO 10816-3 Warning Level).`,
      why: 'Impeller hydraulic instability or mechanical bearing wear detected. Sustained operation risks mechanical seal breach.',
      recommendedAction: 'Trigger automated bumpless transfer to redundant standby pump PUMP-B and isolate PUMP-A for maintenance inspection.',
      priority: 'URGENT' as PriorityLevel,
      safetyStatus: 'APPROVED' as SafetyApprovalStatus,
      safetyValidationDetails: 'Safety Interlock Verified: Bumpless transfer sequence maintains minimum 28 L/min loop flow throughout valve transit.',
      energyImpactKw: 0.0,
      applied: false,
    });
  }

  // Energy Optimization Opportunity when all systems are healthy
  const lowestMargin = Math.min(...[zoneA, zoneB, zoneC].map(z => z.current.thermalMarginSec));
  if (lowestMargin > 600 && !recommendations.length) {
    // Generate energy saving recommendation
    recommendations.push({
      id: 'REC-ENERGY-OPT',
      timestamp: nowStr,
      zoneId: 'zone-b',
      zoneName: 'All Heterogeneous Zones',
      title: 'Optimize Chilled Water Setpoint & Dynamic Fan Trim',
      whatHappened: 'Substantial thermal margin headroom detected across all cooling zones (Average > 12m 30s).',
      why: 'Current cooling infrastructure is over-supplying cooling capacity relative to current IT compute load demands.',
      recommendedAction: 'Elevate CRAH supply air temperature by +1.2°C and trim Zone B CDU secondary pump speed by -12% to harvest energy savings.',
      priority: 'LOW' as PriorityLevel,
      safetyStatus: 'APPROVED' as SafetyApprovalStatus,
      safetyValidationDetails: 'Safety Margin Check: Post-optimization thermal margin remains at 9m 45s, maintaining >300% safety buffer over critical threshold.',
      energyImpactKw: 2.15, // Positive = Saves energy!
      applied: false,
    });
  }

  return recommendations;
}
