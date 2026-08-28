import { ZoneId, ServerNodeTelemetry, ChipTelemetry, ActionRequirementType, DemoScenarioId, ZoneState } from '../types';
import { formatMarginTime } from './thermalPhysics';

/**
 * Initial Server Fleet Configuration across Zone A, Zone B, and Zone C
 */
export function getInitialServerFleet(): ServerNodeTelemetry[] {
  return [
    // -------------------------------------------------------------
    // ZONE A: Air-Cooled Standard Racks (CRAH-ROW-01)
    // -------------------------------------------------------------
    {
      id: 'SRV-A01',
      name: 'General Compute Blade A01',
      zoneId: 'zone-a',
      rackId: 'RACK-A01',
      uPosition: 'U01-U04',
      chassisInletTemp: 22.4,
      chassisExhaustTemp: 34.2,
      chassisDeltaT: 11.8,
      avgDieTemp: 52.3,
      maxDieTemp: 56.1,
      totalPowerKw: 1.15,
      workloadPct: 62,
      coolingControlPct: 70, // Fan speed %
      flowRateLpm: 48.0, // CFM index
      thermalMarginSec: 680,
      thermalMarginFormatted: formatMarginTime(680),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Optimal Baseline',
        shortSummary: 'Stable thermal state',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Airflow delivery and die temperatures are well within ASHRAE A1 envelope.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'CPU-A01-0',
          name: 'AMD EPYC 9654 (96-Core) #0',
          type: 'CPU',
          dieTemp: 53.2,
          hotspotTemp: 56.1,
          maxSafeTemp: 82.0,
          powerWatts: 360,
          tdpWatts: 400,
          utilizationPct: 64,
          clockMhz: 3200,
          fanAirflowCfm: 52,
          thermalMarginSec: 680,
          thermalMarginFormatted: formatMarginTime(680),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Operating under steady airflow.',
          },
        },
        {
          id: 'CPU-A01-1',
          name: 'AMD EPYC 9654 (96-Core) #1',
          type: 'CPU',
          dieTemp: 51.4,
          hotspotTemp: 54.8,
          maxSafeTemp: 82.0,
          powerWatts: 340,
          tdpWatts: 400,
          utilizationPct: 60,
          clockMhz: 3150,
          fanAirflowCfm: 50,
          thermalMarginSec: 720,
          thermalMarginFormatted: formatMarginTime(720),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Nominal CPU die gradient.',
          },
        },
      ],
    },
    {
      id: 'SRV-A02',
      name: 'High-Mem Web Cluster Node A02',
      zoneId: 'zone-a',
      rackId: 'RACK-A01',
      uPosition: 'U05-U08',
      chassisInletTemp: 23.1,
      chassisExhaustTemp: 36.8,
      chassisDeltaT: 13.7,
      avgDieTemp: 58.5,
      maxDieTemp: 62.4,
      totalPowerKw: 1.35,
      workloadPct: 78,
      coolingControlPct: 72,
      flowRateLpm: 46.5,
      thermalMarginSec: 490,
      thermalMarginFormatted: formatMarginTime(490),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Moderate Load',
        shortSummary: 'Monitor during peak hours',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Slight exhaust rise due to high memory throughput, still within safe boundaries.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'CPU-A02-0',
          name: 'Intel Xeon Platinum 8480+ #0',
          type: 'CPU',
          dieTemp: 59.2,
          hotspotTemp: 62.4,
          maxSafeTemp: 84.0,
          powerWatts: 350,
          tdpWatts: 350,
          utilizationPct: 80,
          clockMhz: 3400,
          fanAirflowCfm: 48,
          thermalMarginSec: 490,
          thermalMarginFormatted: formatMarginTime(490),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Approaching upper moderate zone.',
          },
        },
        {
          id: 'CPU-A02-1',
          name: 'Intel Xeon Platinum 8480+ #1',
          type: 'CPU',
          dieTemp: 57.8,
          hotspotTemp: 60.9,
          maxSafeTemp: 84.0,
          powerWatts: 330,
          tdpWatts: 350,
          utilizationPct: 76,
          clockMhz: 3300,
          fanAirflowCfm: 47,
          thermalMarginSec: 520,
          thermalMarginFormatted: formatMarginTime(520),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Nominal.',
          },
        },
      ],
    },
    {
      id: 'SRV-A03',
      name: 'Batch Worker Server A03',
      zoneId: 'zone-a',
      rackId: 'RACK-A02',
      uPosition: 'U09-U12',
      chassisInletTemp: 21.8,
      chassisExhaustTemp: 29.5,
      chassisDeltaT: 7.7,
      avgDieTemp: 42.1,
      maxDieTemp: 44.5,
      totalPowerKw: 0.72,
      workloadPct: 35,
      coolingControlPct: 65,
      flowRateLpm: 50.0,
      thermalMarginSec: 1120,
      thermalMarginFormatted: formatMarginTime(1120),
      status: 'OVERCOOLED',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'BOOST_AVAILABLE',
        label: 'Boost Available (+25% Workload)',
        shortSummary: 'Headroom available to take redirected jobs',
        deltaWorkloadPct: +25,
        deltaCoolingPct: -10,
        reason: 'Low die temperature (44.5°C) and >18m thermal headroom. Can accept heavy batch tasks or reduce fan speed.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'CPU-A03-0',
          name: 'AMD EPYC 9654 #0',
          type: 'CPU',
          dieTemp: 42.1,
          hotspotTemp: 44.5,
          maxSafeTemp: 82.0,
          powerWatts: 190,
          tdpWatts: 400,
          utilizationPct: 35,
          clockMhz: 2400,
          fanAirflowCfm: 52,
          thermalMarginSec: 1120,
          thermalMarginFormatted: formatMarginTime(1120),
          status: 'OVERCOOLED',
          actionRequirement: {
            type: 'BOOST_AVAILABLE',
            label: 'Boost Capacity (+25%)',
            deltaWorkloadPct: +25,
            reason: 'Excessive thermal margin buffer available.',
          },
        },
      ],
    },
    {
      id: 'SRV-A04',
      name: 'Storage & Database Node A04',
      zoneId: 'zone-a',
      rackId: 'RACK-A02',
      uPosition: 'U13-U16',
      chassisInletTemp: 22.0,
      chassisExhaustTemp: 32.1,
      chassisDeltaT: 10.1,
      avgDieTemp: 49.0,
      maxDieTemp: 52.0,
      totalPowerKw: 0.95,
      workloadPct: 54,
      coolingControlPct: 68,
      flowRateLpm: 48.0,
      thermalMarginSec: 790,
      thermalMarginFormatted: formatMarginTime(790),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Optimal Baseline',
        shortSummary: 'Stable',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Consistent disk & memory read/write cycles.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'CPU-A04-0',
          name: 'Intel Xeon Gold 6430 #0',
          type: 'CPU',
          dieTemp: 49.0,
          hotspotTemp: 52.0,
          maxSafeTemp: 84.0,
          powerWatts: 240,
          tdpWatts: 270,
          utilizationPct: 54,
          clockMhz: 2800,
          fanAirflowCfm: 49,
          thermalMarginSec: 790,
          thermalMarginFormatted: formatMarginTime(790),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Balanced operation.',
          },
        },
      ],
    },

    // -------------------------------------------------------------
    // ZONE B: Direct Liquid Cooling (CDU-DLC-02) - 8x H100 AI Supercomputing
    // -------------------------------------------------------------
    {
      id: 'GPU-NODE-B01',
      name: 'NVIDIA HGX H100 SuperCluster Node 01',
      zoneId: 'zone-b',
      rackId: 'RACK-B01',
      uPosition: 'U01-U06',
      chassisInletTemp: 28.5,
      chassisExhaustTemp: 44.8,
      chassisDeltaT: 16.3,
      avgDieTemp: 64.2,
      maxDieTemp: 71.8,
      totalPowerKw: 5.60,
      workloadPct: 86,
      coolingControlPct: 85, // Solenoid valve open %
      flowRateLpm: 12.8,
      thermalMarginSec: 420,
      thermalMarginFormatted: formatMarginTime(420),
      status: 'WARN_HOTSPOT',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'THROTTLE_REQUIRED',
        label: 'Throttle Required (-15% Workload / Valve +10%)',
        shortSummary: 'GPU-2 Hotspot approaching limit',
        deltaWorkloadPct: -15,
        deltaCoolingPct: +10,
        reason: 'GPU Die #2 hotspot reached 71.8°C during tensor training. Throttle workload by 15% or open cold-plate valve to +95%.',
        urgency: 'HIGH',
      },
      chips: [
        {
          id: 'GPU-B01-0',
          name: 'NVIDIA H100 SXM5 80GB [GPU-0]',
          type: 'GPU',
          dieTemp: 62.4,
          hotspotTemp: 68.1,
          maxSafeTemp: 82.0,
          powerWatts: 640,
          tdpWatts: 700,
          utilizationPct: 88,
          clockMhz: 1980,
          coolantFlowLpm: 1.6,
          thermalMarginSec: 460,
          thermalMarginFormatted: formatMarginTime(460),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Cold plate contact verified.',
          },
        },
        {
          id: 'GPU-B01-1',
          name: 'NVIDIA H100 SXM5 80GB [GPU-1]',
          type: 'GPU',
          dieTemp: 63.8,
          hotspotTemp: 69.5,
          maxSafeTemp: 82.0,
          powerWatts: 660,
          tdpWatts: 700,
          utilizationPct: 90,
          clockMhz: 1980,
          coolantFlowLpm: 1.5,
          thermalMarginSec: 430,
          thermalMarginFormatted: formatMarginTime(430),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'High throughput, safe margin.',
          },
        },
        {
          id: 'GPU-B01-2',
          name: 'NVIDIA H100 SXM5 80GB [GPU-2]',
          type: 'GPU',
          dieTemp: 66.5,
          hotspotTemp: 71.8,
          maxSafeTemp: 82.0,
          powerWatts: 690,
          tdpWatts: 700,
          utilizationPct: 95,
          clockMhz: 2010,
          coolantFlowLpm: 1.4,
          thermalMarginSec: 360,
          thermalMarginFormatted: formatMarginTime(360),
          status: 'HOTSPOT',
          actionRequirement: {
            type: 'THROTTLE_REQUIRED',
            label: 'Throttle (-15%)',
            deltaWorkloadPct: -15,
            reason: 'Die junction hotspot rising faster than coolant heat extraction.',
          },
        },
        {
          id: 'GPU-B01-3',
          name: 'NVIDIA H100 SXM5 80GB [GPU-3]',
          type: 'GPU',
          dieTemp: 63.1,
          hotspotTemp: 68.8,
          maxSafeTemp: 82.0,
          powerWatts: 650,
          tdpWatts: 700,
          utilizationPct: 87,
          clockMhz: 1980,
          coolantFlowLpm: 1.6,
          thermalMarginSec: 450,
          thermalMarginFormatted: formatMarginTime(450),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Optimal.',
          },
        },
        {
          id: 'GPU-B01-4',
          name: 'NVIDIA H100 SXM5 80GB [GPU-4]',
          type: 'GPU',
          dieTemp: 64.0,
          hotspotTemp: 69.2,
          maxSafeTemp: 82.0,
          powerWatts: 655,
          tdpWatts: 700,
          utilizationPct: 89,
          clockMhz: 1980,
          coolantFlowLpm: 1.6,
          thermalMarginSec: 440,
          thermalMarginFormatted: formatMarginTime(440),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Optimal.',
          },
        },
        {
          id: 'GPU-B01-5',
          name: 'NVIDIA H100 SXM5 80GB [GPU-5]',
          type: 'GPU',
          dieTemp: 65.2,
          hotspotTemp: 70.9,
          maxSafeTemp: 82.0,
          powerWatts: 680,
          tdpWatts: 700,
          utilizationPct: 92,
          clockMhz: 1995,
          coolantFlowLpm: 1.5,
          thermalMarginSec: 390,
          thermalMarginFormatted: formatMarginTime(390),
          status: 'HOTSPOT',
          actionRequirement: {
            type: 'THROTTLE_REQUIRED',
            label: 'Throttle (-10%)',
            deltaWorkloadPct: -10,
            reason: 'Thermal headroom tightening.',
          },
        },
        {
          id: 'GPU-B01-6',
          name: 'NVIDIA H100 SXM5 80GB [GPU-6]',
          type: 'GPU',
          dieTemp: 62.0,
          hotspotTemp: 67.4,
          maxSafeTemp: 82.0,
          powerWatts: 630,
          tdpWatts: 700,
          utilizationPct: 85,
          clockMhz: 1980,
          coolantFlowLpm: 1.7,
          thermalMarginSec: 480,
          thermalMarginFormatted: formatMarginTime(480),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Optimal.',
          },
        },
        {
          id: 'GPU-B01-7',
          name: 'NVIDIA H100 SXM5 80GB [GPU-7]',
          type: 'GPU',
          dieTemp: 61.8,
          hotspotTemp: 67.0,
          maxSafeTemp: 82.0,
          powerWatts: 625,
          tdpWatts: 700,
          utilizationPct: 84,
          clockMhz: 1980,
          coolantFlowLpm: 1.7,
          thermalMarginSec: 490,
          thermalMarginFormatted: formatMarginTime(490),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Optimal.',
          },
        },
      ],
    },
    {
      id: 'GPU-NODE-B02',
      name: 'NVIDIA HGX H100 SuperCluster Node 02',
      zoneId: 'zone-b',
      rackId: 'RACK-B01',
      uPosition: 'U07-U12',
      chassisInletTemp: 27.2,
      chassisExhaustTemp: 38.4,
      chassisDeltaT: 11.2,
      avgDieTemp: 52.8,
      maxDieTemp: 56.4,
      totalPowerKw: 3.40,
      workloadPct: 48,
      coolingControlPct: 75,
      flowRateLpm: 11.2,
      thermalMarginSec: 890,
      thermalMarginFormatted: formatMarginTime(890),
      status: 'OVERCOOLED',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'BOOST_AVAILABLE',
        label: 'Boost Available (+30% Workload / Can Balance B01)',
        shortSummary: 'High headroom ready for AI batch load transfer',
        deltaWorkloadPct: +30,
        deltaCoolingPct: -15,
        reason: 'Node B02 has 890s (>14m) headroom and 52.8°C avg die temp. Ideal target to receive work transferred from throttled Node B01.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-B02-0',
          name: 'NVIDIA H100 SXM5 [GPU-0]',
          type: 'GPU',
          dieTemp: 52.4,
          hotspotTemp: 56.1,
          maxSafeTemp: 82.0,
          powerWatts: 420,
          tdpWatts: 700,
          utilizationPct: 50,
          clockMhz: 1800,
          coolantFlowLpm: 1.4,
          thermalMarginSec: 890,
          thermalMarginFormatted: formatMarginTime(890),
          status: 'OVERCOOLED',
          actionRequirement: {
            type: 'BOOST_AVAILABLE',
            label: 'Boost Capacity (+30%)',
            deltaWorkloadPct: +30,
            reason: 'Excessive thermal margin.',
          },
        },
        {
          id: 'GPU-B02-1',
          name: 'NVIDIA H100 SXM5 [GPU-1]',
          type: 'GPU',
          dieTemp: 53.0,
          hotspotTemp: 56.4,
          maxSafeTemp: 82.0,
          powerWatts: 430,
          tdpWatts: 700,
          utilizationPct: 52,
          clockMhz: 1800,
          coolantFlowLpm: 1.4,
          thermalMarginSec: 870,
          thermalMarginFormatted: formatMarginTime(870),
          status: 'OVERCOOLED',
          actionRequirement: {
            type: 'BOOST_AVAILABLE',
            label: 'Boost Capacity (+30%)',
            deltaWorkloadPct: +30,
            reason: 'High headroom available.',
          },
        },
        {
          id: 'GPU-B02-2',
          name: 'NVIDIA H100 SXM5 [GPU-2]',
          type: 'GPU',
          dieTemp: 51.8,
          hotspotTemp: 55.0,
          maxSafeTemp: 82.0,
          powerWatts: 410,
          tdpWatts: 700,
          utilizationPct: 46,
          clockMhz: 1800,
          coolantFlowLpm: 1.4,
          thermalMarginSec: 920,
          thermalMarginFormatted: formatMarginTime(920),
          status: 'OVERCOOLED',
          actionRequirement: {
            type: 'BOOST_AVAILABLE',
            label: 'Boost Capacity (+30%)',
            deltaWorkloadPct: +30,
            reason: 'High headroom.',
          },
        },
        {
          id: 'GPU-B02-3',
          name: 'NVIDIA H100 SXM5 [GPU-3]',
          type: 'GPU',
          dieTemp: 52.0,
          hotspotTemp: 55.2,
          maxSafeTemp: 82.0,
          powerWatts: 415,
          tdpWatts: 700,
          utilizationPct: 47,
          clockMhz: 1800,
          coolantFlowLpm: 1.4,
          thermalMarginSec: 910,
          thermalMarginFormatted: formatMarginTime(910),
          status: 'OVERCOOLED',
          actionRequirement: {
            type: 'BOOST_AVAILABLE',
            label: 'Boost Capacity (+30%)',
            deltaWorkloadPct: +30,
            reason: 'Optimal headroom.',
          },
        },
      ],
    },
    {
      id: 'GPU-NODE-B03',
      name: 'NVIDIA HGX H100 SuperCluster Node 03',
      zoneId: 'zone-b',
      rackId: 'RACK-B02',
      uPosition: 'U13-U18',
      chassisInletTemp: 28.0,
      chassisExhaustTemp: 42.1,
      chassisDeltaT: 14.1,
      avgDieTemp: 59.4,
      maxDieTemp: 64.0,
      totalPowerKw: 4.80,
      workloadPct: 72,
      coolingControlPct: 80,
      flowRateLpm: 11.8,
      thermalMarginSec: 640,
      thermalMarginFormatted: formatMarginTime(640),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Optimal Balance',
        shortSummary: 'Stable AI training load',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Coolant manifold flow and die temperatures match target nominal envelope.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-B03-0',
          name: 'NVIDIA H100 SXM5 [GPU-0]',
          type: 'GPU',
          dieTemp: 59.2,
          hotspotTemp: 63.8,
          maxSafeTemp: 82.0,
          powerWatts: 580,
          tdpWatts: 700,
          utilizationPct: 74,
          clockMhz: 1900,
          coolantFlowLpm: 1.5,
          thermalMarginSec: 640,
          thermalMarginFormatted: formatMarginTime(640),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Operating under steady state.',
          },
        },
        {
          id: 'GPU-B03-1',
          name: 'NVIDIA H100 SXM5 [GPU-1]',
          type: 'GPU',
          dieTemp: 59.6,
          hotspotTemp: 64.0,
          maxSafeTemp: 82.0,
          powerWatts: 590,
          tdpWatts: 700,
          utilizationPct: 75,
          clockMhz: 1900,
          coolantFlowLpm: 1.5,
          thermalMarginSec: 630,
          thermalMarginFormatted: formatMarginTime(630),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Steady.',
          },
        },
      ],
    },
    {
      id: 'GPU-NODE-B04',
      name: 'NVIDIA HGX H100 SuperCluster Node 04',
      zoneId: 'zone-b',
      rackId: 'RACK-B02',
      uPosition: 'U19-U24',
      chassisInletTemp: 28.2,
      chassisExhaustTemp: 43.5,
      chassisDeltaT: 15.3,
      avgDieTemp: 61.2,
      maxDieTemp: 66.5,
      totalPowerKw: 5.10,
      workloadPct: 76,
      coolingControlPct: 82,
      flowRateLpm: 12.0,
      thermalMarginSec: 580,
      thermalMarginFormatted: formatMarginTime(580),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Optimal Balance',
        shortSummary: 'Stable',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Uniform thermal dissipation.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-B04-0',
          name: 'NVIDIA H100 SXM5 [GPU-0]',
          type: 'GPU',
          dieTemp: 61.2,
          hotspotTemp: 66.5,
          maxSafeTemp: 82.0,
          powerWatts: 610,
          tdpWatts: 700,
          utilizationPct: 78,
          clockMhz: 1920,
          coolantFlowLpm: 1.5,
          thermalMarginSec: 580,
          thermalMarginFormatted: formatMarginTime(580),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Steady state.',
          },
        },
      ],
    },

    // -------------------------------------------------------------
    // ZONE C: Hybrid RDHx Cooling (RDHx-HYB-03)
    // -------------------------------------------------------------
    {
      id: 'HYB-SRV-C01',
      name: 'Hybrid AI Inference Node C01',
      zoneId: 'zone-c',
      rackId: 'RACK-C01',
      uPosition: 'U01-U04',
      chassisInletTemp: 24.5,
      chassisExhaustTemp: 35.8,
      chassisDeltaT: 11.3,
      avgDieTemp: 54.6,
      maxDieTemp: 58.2,
      totalPowerKw: 2.10,
      workloadPct: 65,
      coolingControlPct: 65,
      flowRateLpm: 9.2,
      thermalMarginSec: 720,
      thermalMarginFormatted: formatMarginTime(720),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Optimal Hybrid Coupling',
        shortSummary: 'Air/Liquid load shared equally',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Rear Door Heat Exchanger delta-T matches secondary water loop return.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-C01-0',
          name: 'NVIDIA L40S PCIe 48GB #0',
          type: 'GPU',
          dieTemp: 55.2,
          hotspotTemp: 58.2,
          maxSafeTemp: 85.0,
          powerWatts: 320,
          tdpWatts: 350,
          utilizationPct: 68,
          clockMhz: 2400,
          thermalMarginSec: 720,
          thermalMarginFormatted: formatMarginTime(720),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Hybrid flow in balance.',
          },
        },
        {
          id: 'CPU-C01-0',
          name: 'Intel Xeon Platinum 8470 #0',
          type: 'CPU',
          dieTemp: 51.0,
          hotspotTemp: 54.0,
          maxSafeTemp: 84.0,
          powerWatts: 280,
          tdpWatts: 350,
          utilizationPct: 60,
          clockMhz: 3000,
          thermalMarginSec: 760,
          thermalMarginFormatted: formatMarginTime(760),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Stable.',
          },
        },
      ],
    },
    {
      id: 'HYB-SRV-C02',
      name: 'Hybrid AI Inference Node C02',
      zoneId: 'zone-c',
      rackId: 'RACK-C01',
      uPosition: 'U05-U08',
      chassisInletTemp: 24.2,
      chassisExhaustTemp: 31.0,
      chassisDeltaT: 6.8,
      avgDieTemp: 44.0,
      maxDieTemp: 47.0,
      totalPowerKw: 1.20,
      workloadPct: 38,
      coolingControlPct: 60,
      flowRateLpm: 8.8,
      thermalMarginSec: 1050,
      thermalMarginFormatted: formatMarginTime(1050),
      status: 'OVERCOOLED',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'BOOST_AVAILABLE',
        label: 'Boost Available (+20% Workload)',
        shortSummary: 'Ample headroom for scale up',
        deltaWorkloadPct: +20,
        deltaCoolingPct: -10,
        reason: 'Low die temp (47°C) and >17m margin. Safe to scale up batch inference or reduce RDHx fan speed.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-C02-0',
          name: 'NVIDIA L40S PCIe 48GB #0',
          type: 'GPU',
          dieTemp: 44.0,
          hotspotTemp: 47.0,
          maxSafeTemp: 85.0,
          powerWatts: 200,
          tdpWatts: 350,
          utilizationPct: 40,
          clockMhz: 2100,
          thermalMarginSec: 1050,
          thermalMarginFormatted: formatMarginTime(1050),
          status: 'OVERCOOLED',
          actionRequirement: {
            type: 'BOOST_AVAILABLE',
            label: 'Boost Capacity (+20%)',
            deltaWorkloadPct: +20,
            reason: 'High headroom.',
          },
        },
      ],
    },
    {
      id: 'HYB-SRV-C03',
      name: 'Hybrid AI Inference Node C03',
      zoneId: 'zone-c',
      rackId: 'RACK-C02',
      uPosition: 'U09-U12',
      chassisInletTemp: 25.0,
      chassisExhaustTemp: 38.9,
      chassisDeltaT: 13.9,
      avgDieTemp: 58.2,
      maxDieTemp: 63.1,
      totalPowerKw: 2.45,
      workloadPct: 82,
      coolingControlPct: 70,
      flowRateLpm: 9.0,
      thermalMarginSec: 540,
      thermalMarginFormatted: formatMarginTime(540),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Stable Workload',
        shortSummary: 'High throughput LLM serving',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Temperatures stable at 63.1°C under high LLM inference concurrency.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-C03-0',
          name: 'NVIDIA L40S PCIe 48GB #0',
          type: 'GPU',
          dieTemp: 58.2,
          hotspotTemp: 63.1,
          maxSafeTemp: 85.0,
          powerWatts: 340,
          tdpWatts: 350,
          utilizationPct: 84,
          clockMhz: 2450,
          thermalMarginSec: 540,
          thermalMarginFormatted: formatMarginTime(540),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Operating nominally.',
          },
        },
      ],
    },
    {
      id: 'HYB-SRV-C04',
      name: 'Hybrid AI Inference Node C04',
      zoneId: 'zone-c',
      rackId: 'RACK-C02',
      uPosition: 'U13-U16',
      chassisInletTemp: 24.8,
      chassisExhaustTemp: 36.0,
      chassisDeltaT: 11.2,
      avgDieTemp: 53.0,
      maxDieTemp: 56.8,
      totalPowerKw: 1.90,
      workloadPct: 60,
      coolingControlPct: 65,
      flowRateLpm: 9.0,
      thermalMarginSec: 740,
      thermalMarginFormatted: formatMarginTime(740),
      status: 'OPTIMAL',
      manualWorkloadOffsetPct: 0,
      manualCoolingOffsetPct: 0,
      actionRequirement: {
        type: 'OPTIMAL',
        label: 'Optimal Baseline',
        shortSummary: 'Balanced',
        deltaWorkloadPct: 0,
        deltaCoolingPct: 0,
        reason: 'Nominal.',
        urgency: 'LOW',
      },
      chips: [
        {
          id: 'GPU-C04-0',
          name: 'NVIDIA L40S PCIe 48GB #0',
          type: 'GPU',
          dieTemp: 53.0,
          hotspotTemp: 56.8,
          maxSafeTemp: 85.0,
          powerWatts: 290,
          tdpWatts: 350,
          utilizationPct: 62,
          clockMhz: 2350,
          thermalMarginSec: 740,
          thermalMarginFormatted: formatMarginTime(740),
          status: 'OPTIMAL',
          actionRequirement: {
            type: 'OPTIMAL',
            label: 'Stable',
            deltaWorkloadPct: 0,
            reason: 'Balanced.',
          },
        },
      ],
    },
  ];
}

/**
 * Step Physics for all Servers and Chips based on current Zone environment and scenarios
 */
export function stepServerFleetPhysics(
  fleet: ServerNodeTelemetry[],
  zones: Record<ZoneId, ZoneState>,
  activeScenario: DemoScenarioId
): ServerNodeTelemetry[] {
  return fleet.map((server) => {
    const zone = zones[server.zoneId];
    if (!zone) return server;

    const zoneTelemetry = zone.current;

    // Apply manual user workload and cooling offsets
    const effectiveBaseWorkload = Math.max(10, Math.min(100, zoneTelemetry.workloadPct + server.manualWorkloadOffsetPct));
    const effectiveCooling = Math.max(20, Math.min(100, server.coolingControlPct + server.manualCoolingOffsetPct));

    // Perturbation multipliers based on scenario
    let serverLoadMultiplier = 1.0;
    let coolingEfficiency = 1.0;

    if (activeScenario === 'high_workload') {
      if (server.id === 'GPU-NODE-B01' || server.id === 'GPU-NODE-B03') {
        serverLoadMultiplier = 1.25;
      }
    } else if (activeScenario === 'low_flow') {
      if (server.zoneId === 'zone-b') {
        coolingEfficiency = 0.45; // restricted flow
      }
    } else if (activeScenario === 'fan_degradation') {
      if (server.zoneId === 'zone-a') {
        coolingEfficiency = 0.55;
      }
    } else if (activeScenario === 'overcooling_waste') {
      coolingEfficiency = 1.4;
      serverLoadMultiplier = 0.7;
    }

    const currentWorkload = Math.max(10, Math.min(100, Math.round(effectiveBaseWorkload * serverLoadMultiplier)));

    // Update individual chips
    const updatedChips: ChipTelemetry[] = server.chips.map((chip, idx) => {
      // Individual chip variance & hotspot modeling
      const chipWorkload = Math.max(10, Math.min(100, currentWorkload + (idx % 2 === 0 ? 3 : -2)));
      const powerFactor = chipWorkload / 100;
      const powerWatts = Math.round(120 + powerFactor * (chip.tdpWatts - 120));

      // Heat generation vs heat extraction
      const heatLoad = (powerWatts / chip.tdpWatts) * 45;
      const heatExtracted = (effectiveCooling / 100) * 40 * coolingEfficiency;
      const netDelta = heatLoad - heatExtracted;

      // Die temp calculation
      const baseDie = chip.type === 'GPU' ? 52.0 : 44.0;
      const calculatedDieTemp = Number(Math.max(30.0, Math.min(chip.maxSafeTemp + 10.0, baseDie + netDelta * 0.9 + (zoneTelemetry.temperature - 25) * 0.5)).toFixed(1));
      
      // Hotspot die junction differential
      const hotspotOffset = chip.type === 'GPU' ? 5.5 + (chipWorkload > 85 ? 3.0 : 0) : 3.5;
      const hotspotTemp = Number((calculatedDieTemp + hotspotOffset).toFixed(1));

      // Compute chip thermal margin
      const headroom = Math.max(0, chip.maxSafeTemp - hotspotTemp);
      let chipMarginSec = 800;
      if (headroom <= 2.0) {
        chipMarginSec = 45; // Critical immediate limit
      } else if (headroom <= 6.0) {
        chipMarginSec = 180;
      } else if (headroom <= 12.0) {
        chipMarginSec = 380;
      } else {
        chipMarginSec = Math.round((headroom / 30) * 1200);
      }

      // Determine chip requirement action
      let chipActionReqType: ActionRequirementType = 'OPTIMAL';
      let chipActionLabel = 'Stable';
      let chipDeltaWorkload = 0;
      let chipReason = 'Nominal die temperature.';
      let chipStatus: ChipTelemetry['status'] = 'OPTIMAL';

      if (hotspotTemp >= chip.maxSafeTemp - 3.0 || chipMarginSec < 180) {
        chipStatus = 'CRITICAL';
        chipActionReqType = 'THROTTLE_REQUIRED';
        chipDeltaWorkload = -25;
        chipActionLabel = 'Throttle (-25% Load Throttle)';
        chipReason = `Critical hotspot at ${hotspotTemp}°C exceeds safety floor. Throttle compute clock immediately.`;
      } else if (hotspotTemp >= chip.maxSafeTemp - 9.0 || chipMarginSec < 360) {
        chipStatus = 'HOTSPOT';
        chipActionReqType = 'THROTTLE_REQUIRED';
        chipDeltaWorkload = -15;
        chipActionLabel = 'Throttle (-15% Load)';
        chipReason = `Hotspot at ${hotspotTemp}°C narrowing thermal headroom to ${formatMarginTime(chipMarginSec)}.`;
      } else if (chipMarginSec > 900 && calculatedDieTemp < 52.0 && chipWorkload < 60) {
        chipStatus = 'OVERCOOLED';
        chipActionReqType = 'BOOST_AVAILABLE';
        chipDeltaWorkload = +20;
        chipActionLabel = 'Boost Available (+20% Headroom)';
        chipReason = `Die temperature ${calculatedDieTemp}°C is over-cooled with >15m margin. Safe to scale up workload.`;
      }

      return {
        ...chip,
        dieTemp: calculatedDieTemp,
        hotspotTemp,
        powerWatts,
        utilizationPct: chipWorkload,
        thermalMarginSec: chipMarginSec,
        thermalMarginFormatted: formatMarginTime(chipMarginSec),
        status: chipStatus,
        actionRequirement: {
          type: chipActionReqType,
          label: chipActionLabel,
          deltaWorkloadPct: chipDeltaWorkload,
          reason: chipReason,
        },
      };
    });

    // Aggregate server level metrics
    const avgDie = Number((updatedChips.reduce((sum, c) => sum + c.dieTemp, 0) / updatedChips.length).toFixed(1));
    const maxDie = Math.max(...updatedChips.map((c) => c.hotspotTemp));
    const totalPowerKw = Number(((updatedChips.reduce((sum, c) => sum + c.powerWatts, 0) * 1.15) / 1000).toFixed(2));
    const minMarginSec = Math.min(...updatedChips.map((c) => c.thermalMarginSec));

    // Server-level Requirement Action (Throttle Required / Boost Available)
    let serverReqType: ActionRequirementType = 'OPTIMAL';
    let serverLabel = 'Optimal Baseline';
    let serverSummary = 'System in thermal equilibrium';
    let deltaW = 0;
    let deltaC = 0;
    let reason = 'Operating within safe parameters.';
    let urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' = 'LOW';
    let serverStatus: ServerNodeTelemetry['status'] = 'OPTIMAL';

    if (minMarginSec < 180 || maxDie >= 78.0) {
      serverStatus = 'CRITICAL_LIMIT';
      serverReqType = 'THROTTLE_REQUIRED';
      serverLabel = 'Throttle Required (-25% Workload / Max Cooling)';
      serverSummary = '🚨 Immediate Workload Throttle Required';
      deltaW = -25;
      deltaC = +20;
      reason = `Hotspot on die (${maxDie}°C) gives only ${formatMarginTime(minMarginSec)} remaining headroom. Throttle node load by 25% or shift AI training batch to cool node.`;
      urgency = 'URGENT';
    } else if (minMarginSec < 420 || maxDie >= 70.0) {
      serverStatus = 'WARN_HOTSPOT';
      serverReqType = 'THROTTLE_REQUIRED';
      serverLabel = 'Throttle Required (-15% Workload / Open Valve +15%)';
      serverSummary = '⚠️ Workload Reduction Advised';
      deltaW = -15;
      deltaC = +15;
      reason = `Thermal margin compressed to ${formatMarginTime(minMarginSec)}. Scale down compute clock by 15% or boost local cold plate coolant valve.`;
      urgency = 'HIGH';
    } else if (minMarginSec > 850 && avgDie < 54.0 && currentWorkload < 60) {
      serverStatus = 'OVERCOOLED';
      serverReqType = 'BOOST_AVAILABLE';
      serverLabel = 'Boost Available (+25% Workload Can Be Added)';
      serverSummary = '⚡ High Headroom Available (Capacity Boost)';
      deltaW = +25;
      deltaC = -10;
      reason = `Node has ample headroom (${formatMarginTime(minMarginSec)}) and low die temp (${avgDie}°C). Safe to increase IT workload or receive re-routed tasks from hotter servers.`;
      urgency = 'LOW';
    }

    return {
      ...server,
      workloadPct: currentWorkload,
      avgDieTemp: avgDie,
      maxDieTemp: maxDie,
      totalPowerKw,
      thermalMarginSec: minMarginSec,
      thermalMarginFormatted: formatMarginTime(minMarginSec),
      status: serverStatus,
      chips: updatedChips,
      actionRequirement: {
        type: serverReqType,
        label: serverLabel,
        shortSummary: serverSummary,
        deltaWorkloadPct: deltaW,
        deltaCoolingPct: deltaC,
        reason,
        urgency,
      },
    };
  });
}
