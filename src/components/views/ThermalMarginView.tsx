import React from 'react';
import { 
  Timer, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  HelpCircle, 
  Info, 
  TrendingDown, 
  Cpu, 
  Droplet, 
  Activity,
  Layers
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { Sparkline } from '../common/Sparkline';
import { formatMarginTime } from '../../engine/thermalPhysics';

export const ThermalMarginView: React.FC = () => {
  const { 
    zones, 
    overallThermalMarginFormatted, 
    overallThermalMarginSec, 
    overallRiskLevel 
  } = useSimulation();

  const zoneA = zones['zone-a'];
  const zoneB = zones['zone-b'];
  const zoneC = zones['zone-c'];

  // Generate a detailed multi-point time-to-limit curve for the primary zone (Zone B Liquid)
  const marginHistory = zoneB.history.map((h) => h.thermalMarginSec);

  // Theoretical physics decay curves under active load
  const timeSteps = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20];
  const activeRate = zoneB.rateOfChange; // °C / min
  const curvePoints = timeSteps.map((t) => {
    const projectedMargin = Math.max(0, zoneB.current.thermalMarginSec - (t * 60 * (1 + Math.max(0, activeRate * 0.4))));
    return {
      minute: t,
      marginSec: projectedMargin,
      formatted: formatMarginTime(projectedMargin),
      warningLimit: 600, // 10 mins
      criticalLimit: 180, // 3 mins
    };
  });

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* 1. Header Banner & High-Priority Headline */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/80 via-white to-cyan-50/80 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-xl bg-blue-100 text-blue-700 border border-blue-200">
                <Timer className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-mono text-slate-900 tracking-tight">
                  THERMAL MARGIN — TIME TO LIMIT
                </h1>
                <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                  Core Predictive Safe Thermal Headroom Engine
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              <strong className="text-slate-900">“Thermal Margin represents estimated remaining safe thermal headroom before the defined thermal limit is approached.”</strong> Rather than representing thermal safety solely as static temperature thresholds, THERMALINK models thermal inertia, fluid mass transport delays, and dynamic heat accumulation (Q_in - Q_cool) into an actionable time domain.
            </p>
          </div>

          {/* Time-To-Limit Large Hero Display */}
          <div className="bg-white p-5 rounded-2xl border border-blue-200 text-right shadow-md shadow-blue-500/5 min-w-[260px]">
            <span className="text-[11px] font-mono text-blue-700 uppercase tracking-wider block font-bold">
              REMAINING SAFE THERMAL HEADROOM
            </span>
            <div className={`text-4xl font-extrabold font-mono tracking-tight mt-1 ${
              overallRiskLevel === 'CRITICAL' ? 'text-rose-600 animate-pulse' :
              overallRiskLevel === 'ELEVATED' ? 'text-amber-600' : 'text-blue-700'
            }`}>
              {overallThermalMarginFormatted}
            </div>
            <div className="flex items-center justify-end gap-2 mt-1.5 text-xs font-mono">
              <span className="text-slate-500 font-medium">Risk Assessment:</span>
              <span className={`font-bold ${overallRiskLevel === 'CRITICAL' ? 'text-rose-600' : 'text-emerald-700'}`}>
                {overallRiskLevel}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Large Time-To-Limit Graph & Envelopes */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Continuous Thermal Margin Trajectory & Thresholds</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Live mathematical margin curve against ASHRAE TC 9.9 warning and critical trip thresholds
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-blue-600 inline-block" />
              <span className="text-slate-700">Live Margin (s)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-amber-500 border-b border-dashed border-amber-500 inline-block" />
              <span className="text-amber-700">Warning Threshold (10m / 600s)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-rose-600 border-b border-dashed border-rose-600 inline-block" />
              <span className="text-rose-700">Critical Threshold (03m / 180s)</span>
            </div>
          </div>
        </div>

        {/* Large Chart Canvas */}
        <div className="h-64 bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
          <Sparkline
            data={marginHistory}
            height={180}
            color={overallRiskLevel === 'CRITICAL' ? '#e11d48' : '#2563eb'}
            warningThreshold={600}
            criticalThreshold={180}
            min={0}
            max={1200}
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-500 font-semibold pt-2 border-t border-slate-200">
            <span>-60 SECONDS (PAST)</span>
            <span>-30 SECONDS</span>
            <span className="text-blue-700 font-bold">NOW: {overallThermalMarginFormatted}</span>
            <span>+5 MIN (PROJECTED)</span>
            <span>+15 MIN (FORECAST)</span>
          </div>
        </div>

        {/* Informative Callout Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200">
            <span className="text-[10px] font-mono text-emerald-800 uppercase tracking-wider block font-bold">
              Safe Operation Window
            </span>
            <span className="text-sm font-bold font-mono text-emerald-700 mt-1 block">
              &gt; 10m 00s (600s) Headroom
            </span>
            <p className="text-[11px] text-slate-600 font-medium mt-1">
              Autonomous energy optimization mode active; cooling fans/pumps safely trimmed.
            </p>
          </div>

          <div className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200">
            <span className="text-[10px] font-mono text-amber-800 uppercase tracking-wider block font-bold">
              Warning Advisory Window
            </span>
            <span className="text-sm font-bold font-mono text-amber-700 mt-1 block">
              03m 00s – 10m 00s
            </span>
            <p className="text-[11px] text-slate-600 font-medium mt-1">
              AI recommendations queued to restore flow/airflow before hardware safety limit is engaged.
            </p>
          </div>

          <div className="bg-rose-50/70 p-3.5 rounded-xl border border-rose-200">
            <span className="text-[10px] font-mono text-rose-800 uppercase tracking-wider block font-bold">
              Critical Emergency Window
            </span>
            <span className="text-sm font-bold font-mono text-rose-700 mt-1 block">
              &lt; 03m 00s (180s)
            </span>
            <p className="text-[11px] text-slate-600 font-medium mt-1">
              Immediate cooling boost & automatic workload throttling initiated to prevent thermal shutdown.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Heterogeneous Zone Comparison: Margin by Architecture */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold font-mono text-slate-900 uppercase tracking-wider">
          Thermal Margin Across Heterogeneous Cooling Subsystems
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Zone A Air Cooling */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-emerald-700 uppercase">
                Zone A — Air Cooling
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                CRAC/CRAH
              </span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-slate-900">
              {zoneA.current.thermalMarginFormatted}
            </div>
            <div className="space-y-1 text-xs font-mono text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Exhaust Temp:</span>
                <span className="font-bold text-slate-900">{zoneA.current.temperature.toFixed(1)}°C (Limit: {zoneA.config.criticalTemp}°C)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Airflow Velocity:</span>
                <span className="font-bold text-slate-900">{zoneA.current.flowRate} CFM index</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">dT/dt Slew Rate:</span>
                <span className={`font-bold ${zoneA.rateOfChange > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {zoneA.rateOfChange > 0 ? `+${zoneA.rateOfChange}` : zoneA.rateOfChange}°C/min
                </span>
              </div>
            </div>
          </div>

          {/* Zone B Liquid Cooling */}
          <div className="glass-panel p-5 rounded-2xl border border-blue-200 space-y-3 bg-gradient-to-b from-blue-50/50 to-white shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-blue-700 uppercase">
                Zone B — Liquid Cooling
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                DIRECT-TO-CHIP
              </span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-blue-700">
              {zoneB.current.thermalMarginFormatted}
            </div>
            <div className="space-y-1 text-xs font-mono text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Coolant Temp:</span>
                <span className="font-bold text-slate-900">{zoneB.current.temperature.toFixed(1)}°C (Limit: {zoneB.config.criticalTemp}°C)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Coolant Flow:</span>
                <span className="font-bold text-slate-900">{zoneB.current.flowRate} L/min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">dT/dt Slew Rate:</span>
                <span className={`font-bold ${zoneB.rateOfChange > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {zoneB.rateOfChange > 0 ? `+${zoneB.rateOfChange}` : zoneB.rateOfChange}°C/min
                </span>
              </div>
            </div>
          </div>

          {/* Zone C Hybrid Cooling */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-indigo-700 uppercase">
                Zone C — Hybrid Cooling
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                RDHx REAR DOOR
              </span>
            </div>
            <div className="text-3xl font-extrabold font-mono text-slate-900">
              {zoneC.current.thermalMarginFormatted}
            </div>
            <div className="space-y-1 text-xs font-mono text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Core Temp:</span>
                <span className="font-bold text-slate-900">{zoneC.current.temperature.toFixed(1)}°C (Limit: {zoneC.config.criticalTemp}°C)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">Hydraulic Flow:</span>
                <span className="font-bold text-slate-900">{zoneC.current.flowRate} L/min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-medium">dT/dt Slew Rate:</span>
                <span className={`font-bold ${zoneC.rateOfChange > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {zoneC.rateOfChange > 0 ? `+${zoneC.rateOfChange}` : zoneC.rateOfChange}°C/min
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
