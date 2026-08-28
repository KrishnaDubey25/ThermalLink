import { ZoneState, PredictionPoint } from '../types';
import { formatMarginTime, calculateRiskLevel } from './thermalPhysics';

export function calculateForecastTrajectory(zone: ZoneState): PredictionPoint[] {
  const current = zone.current;
  const cfg = zone.config;
  const dTdt = zone.rateOfChange; // °C per minute

  const timeHorizons = [
    { label: 'NOW', offsetMin: 0 },
    { label: '+5 MIN', offsetMin: 5 },
    { label: '+10 MIN', offsetMin: 10 },
    { label: '+15 MIN', offsetMin: 15 },
    { label: '+30 MIN', offsetMin: 30 },
  ];

  const safetyLimitSec = 180; // 3 minutes hard critical limit

  return timeHorizons.map((th) => {
    if (th.offsetMin === 0) {
      return {
        timeLabel: th.label,
        timeOffsetMin: 0,
        predictedTemp: current.temperature,
        predictedMarginSec: current.thermalMarginSec,
        predictedMarginFormatted: current.thermalMarginFormatted,
        lowerMarginSec: Math.max(0, current.thermalMarginSec - 60),
        upperMarginSec: current.thermalMarginSec + 60,
        safetyLimitSec,
        riskLevel: zone.riskLevel,
      };
    }

    // Trajectory prediction using physics differential model: T(t) = T_0 + dT/dt * t + damping
    const damping = Math.exp(-0.04 * th.offsetMin);
    const tempDelta = dTdt * th.offsetMin * damping;
    const predictedTemp = Number((current.temperature + tempDelta).toFixed(1));

    // Dynamic margin calculation at future time
    let projectedMarginSec = 0;
    const remainingHeadroom = Math.max(0, cfg.criticalTemp - predictedTemp);

    if (dTdt > 0.05) {
      // Actively warming up
      projectedMarginSec = Math.max(15, current.thermalMarginSec - (th.offsetMin * 60 * (1 + dTdt * 0.2)));
    } else if (dTdt < -0.05) {
      // Actively cooling down / recovering
      projectedMarginSec = Math.min(3600, current.thermalMarginSec + (th.offsetMin * 45));
    } else {
      // Steady state with minor drift
      projectedMarginSec = (remainingHeadroom / cfg.criticalTemp) * 20 * 60;
    }

    projectedMarginSec = Math.max(20, Math.round(projectedMarginSec));
    const risk = calculateRiskLevel(projectedMarginSec, predictedTemp, cfg.criticalTemp);

    // Uncertainty confidence envelope expands over forecast horizon
    const uncertaintySec = Math.round(th.offsetMin * 18);

    return {
      timeLabel: th.label,
      timeOffsetMin: th.offsetMin,
      predictedTemp,
      predictedMarginSec: projectedMarginSec,
      predictedMarginFormatted: formatMarginTime(projectedMarginSec),
      lowerMarginSec: Math.max(0, projectedMarginSec - uncertaintySec),
      upperMarginSec: projectedMarginSec + uncertaintySec,
      safetyLimitSec,
      riskLevel: risk,
    };
  });
}
