import { MaintenanceAsset, ComponentStatus, ZoneState } from '../types';

export function calculateMaintenanceAssets(zoneA: ZoneState, zoneB: ZoneState, zoneC: ZoneState): MaintenanceAsset[] {
  const zb = zoneB.current;
  const za = zoneA.current;
  const zc = zoneC.current;

  // Pump asset (Zone B CDU)
  const pumpVib = zb.vibration;
  let pumpHealth = 92;
  let pumpStatus: ComponentStatus = 'NORMAL';
  if (pumpVib > 3.8) {
    pumpHealth = 48;
    pumpStatus = 'HIGH RISK';
  } else if (pumpVib > 2.5) {
    pumpHealth = 72;
    pumpStatus = 'DEGRADING';
  } else if (pumpVib > 1.8) {
    pumpHealth = 84;
    pumpStatus = 'WATCH';
  }

  // Fan asset (Zone A CRAH)
  const fanFlow = za.flowRate;
  let fanHealth = 89;
  let fanStatus: ComponentStatus = 'NORMAL';
  if (fanFlow < 30) {
    fanHealth = 52;
    fanStatus = 'DEGRADING';
  } else if (fanFlow < 38) {
    fanHealth = 74;
    fanStatus = 'WATCH';
  }

  // Heat Exchanger asset (Plate Heat Exchanger PHE-01)
  const hexTemp = zc.temperature;
  let hexHealth = 86;
  let hexStatus: ComponentStatus = 'NORMAL';
  if (hexTemp > 50) {
    hexHealth = 65;
    hexStatus = 'WATCH';
  }

  // CDU Controller (Zone B)
  const cduHealth = zb.flowRate < 25 ? 68 : 95;
  const cduStatus: ComponentStatus = zb.flowRate < 25 ? 'WATCH' : 'NORMAL';

  return [
    {
      id: 'ASSET-CDU-01',
      name: 'Coolant Distribution Unit (CDU-01)',
      type: 'CDU',
      zone: 'Zone B — Direct Liquid',
      healthScore: cduHealth,
      status: cduStatus,
      vibrationRms: pumpVib,
      operatingHours: 8420,
      thermalResistanceRth: 0.18,
      mtbfHoursRemaining: cduHealth < 70 ? 850 : 4200,
      lastService: '14 days ago',
      recommendedAction: cduHealth < 70 ? 'Inspect proportional mixing valve & pressure differential sensors' : 'Routine quarterly calibration scheduled in 45 days',
      degradationTrend: [98, 96, 94, 91, 88, 82, cduHealth],
    },
    {
      id: 'ASSET-PUMP-01',
      name: 'Primary In-Line Variable Pump (PUMP-A)',
      type: 'PUMP',
      zone: 'Zone B — Direct Liquid',
      healthScore: pumpHealth,
      status: pumpStatus,
      vibrationRms: pumpVib,
      operatingHours: 12150,
      thermalResistanceRth: 0.22,
      mtbfHoursRemaining: pumpHealth < 50 ? 120 : pumpHealth < 75 ? 980 : 5400,
      lastService: '32 days ago',
      recommendedAction: pumpHealth < 50 ? 'Immediate bearing alignment & seal replacement required' : pumpHealth < 80 ? 'Schedule acoustic vibration ultrasound check' : 'Nominal hydraulic operation',
      degradationTrend: [95, 94, 92, 88, 81, 72, pumpHealth],
    },
    {
      id: 'ASSET-FAN-CRAH',
      name: 'CRAH EC Fan Array Bank 04',
      type: 'FAN',
      zone: 'Zone A — Air Cooling',
      healthScore: fanHealth,
      status: fanStatus,
      vibrationRms: 0.85,
      operatingHours: 16800,
      thermalResistanceRth: 0.42,
      mtbfHoursRemaining: fanHealth < 60 ? 450 : 3800,
      lastService: '60 days ago',
      recommendedAction: fanHealth < 60 ? 'Clean intake HEPA filters and inspect fan motor driver IGBTs' : 'Airflow distribution within nominal envelope',
      degradationTrend: [94, 93, 91, 89, 84, 78, fanHealth],
    },
    {
      id: 'ASSET-HEX-02',
      name: 'Brazed Plate Heat Exchanger (PHE-2)',
      type: 'HEAT_EXCHANGER',
      zone: 'Zone C — Hybrid Cooling',
      healthScore: hexHealth,
      status: hexStatus,
      vibrationRms: 0.42,
      operatingHours: 9340,
      thermalResistanceRth: 0.16,
      mtbfHoursRemaining: 6200,
      lastService: '21 days ago',
      recommendedAction: hexHealth < 70 ? 'Execute automated chemical descaling / reverse backwash' : 'Thermal transfer efficiency nominal at 94.2%',
      degradationTrend: [96, 95, 94, 91, 90, 88, hexHealth],
    },
  ];
}
