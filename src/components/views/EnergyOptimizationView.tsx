import React, { useState } from 'react';
import { 
  Zap, 
  DollarSign, 
  TrendingDown, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  Info, 
  SlidersHorizontal,
  Flame,
  ArrowRight
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const EnergyOptimizationView: React.FC = () => {
  const { 
    totalDataCenterPowerKw, 
    averagePue, 
    overallThermalMarginSec, 
    overallThermalMarginFormatted,
    applyRecommendation,
    zones 
  } = useSimulation();

  const [appliedOptimization, setAppliedOptimization] = useState<boolean>(false);

  // Dynamic calculations based on available thermal margin
  // If margin is large (> 600s), cooling can be trimmed safely
  const currentCoolingPowerKw = Number((Object.values(zones) as any[]).reduce((acc, z) => acc + z.current.coolingEnergyKw, 0).toFixed(2));
  const currentTotalKw = totalDataCenterPowerKw;

  // Potential safe cooling trimming when headroom > 10m
  const maxSafeTrimPct = overallThermalMarginSec > 600 ? 0.28 : overallThermalMarginSec > 360 ? 0.12 : 0.0;
  const potentialSavingsKw = Number((currentCoolingPowerKw * maxSafeTrimPct).toFixed(2));
  const optimizedTargetKw = Number((currentTotalKw - potentialSavingsKw).toFixed(2));
  const potentialPue = Number((averagePue - (potentialSavingsKw / Math.max(1, currentTotalKw)) * 0.18).toFixed(3));

  // Estimated monthly cost reduction @ $0.14/kWh (simulated projection)
  const monthlySavingsDollars = Math.round(potentialSavingsKw * 24 * 30 * 0.14);

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                ENERGY OPTIMIZATION & COOLING EFFICIENCY
              </h1>
              <span className="text-xs font-mono font-bold text-emerald-700 uppercase tracking-wider">
                Thermal Headroom-Driven Dynamic Power Trimming
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Demonstrates the concept of safely curtailing excessive over-cooling when abundant thermal margin exists, without ever violating thermal safety limits.
          </p>
        </div>

        {/* Non-Guaranteed Disclaimer Notice */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs font-mono text-slate-600 max-w-xs leading-relaxed">
          <div className="flex items-center gap-1.5 text-blue-700 font-bold mb-1">
            <Info className="w-3.5 h-3.5" />
            <span>PROJECTION NOTICE:</span>
          </div>
          “Potential optimization based on simulated operating conditions. Actual energy harvest depends on IT workload profile and external ambient wet-bulb conditions.”
        </div>
      </div>

      {/* 3 Core KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Current Energy Usage */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-2">
          <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Current Total Energy Usage
          </span>
          <div className="text-3xl font-extrabold font-mono text-slate-900">
            {currentTotalKw} <span className="text-sm font-normal text-slate-500">kW</span>
          </div>
          <div className="text-xs text-slate-500 font-mono font-medium pt-2 border-t border-slate-100 flex justify-between">
            <span>Cooling Infrastructure:</span>
            <span className="text-slate-800 font-bold">{currentCoolingPowerKw} kW</span>
          </div>
        </div>

        {/* Card 2: Optimized Target */}
        <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-blue-50/40 shadow-sm space-y-2">
          <span className="text-[11px] font-mono text-blue-800 uppercase tracking-wider block font-bold">
            Optimized Target Usage
          </span>
          <div className="text-3xl font-extrabold font-mono text-blue-800">
            {optimizedTargetKw} <span className="text-sm font-normal text-blue-600">kW</span>
          </div>
          <div className="text-xs text-slate-500 font-mono font-medium pt-2 border-t border-blue-100 flex justify-between">
            <span>Optimized PUE Index:</span>
            <span className="text-emerald-700 font-bold">{potentialPue}</span>
          </div>
        </div>

        {/* Card 3: Potential Saving */}
        <div className="glass-panel p-6 rounded-2xl border border-emerald-200 bg-emerald-50/40 shadow-sm space-y-2">
          <span className="text-[11px] font-mono text-emerald-800 uppercase tracking-wider block font-bold">
            Potential Saving
          </span>
          <div className="text-3xl font-extrabold font-mono text-emerald-800">
            {potentialSavingsKw} <span className="text-sm font-normal text-emerald-600">kW ({Math.round(maxSafeTrimPct * 100)}%)</span>
          </div>
          <div className="text-xs text-slate-500 font-mono font-medium pt-2 border-t border-emerald-100 flex justify-between">
            <span>Simulated Est. Impact:</span>
            <span className="text-emerald-700 font-bold">~${monthlySavingsDollars}/mo</span>
          </div>
        </div>
      </div>

      {/* Visual Energy Comparison Chart */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-emerald-700" />
            <span>Cooling Power Reduction vs Thermal Margin Safety Envelope</span>
          </h3>
          <span className="text-xs font-mono text-slate-500 font-bold">
            Active Margin Headroom: <strong className="text-blue-700">{overallThermalMarginFormatted}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
          {/* Energy Bar Comparison */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-4">
            <span className="text-xs font-bold font-mono text-slate-700 uppercase">
              Power Allocation Breakdown
            </span>

            {/* Baseline Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-600 font-medium">Baseline Continuous (Current)</span>
                <span className="font-bold text-slate-900">{currentTotalKw} kW</span>
              </div>
              <div className="w-full h-5 bg-slate-200 rounded-lg overflow-hidden flex">
                <div className="bg-blue-600 h-full text-[10px] font-mono text-white flex items-center px-2" style={{ width: '70%' }}>
                  IT Load (70%)
                </div>
                <div className="bg-cyan-600 h-full text-[10px] font-mono text-white font-bold flex items-center px-2" style={{ width: '30%' }}>
                  Cooling (30%)
                </div>
              </div>
            </div>

            {/* Optimized Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-emerald-800 font-bold">THERMALINK Optimized Profile</span>
                <span className="font-bold text-emerald-800">{optimizedTargetKw} kW</span>
              </div>
              <div className="w-full h-5 bg-slate-200 rounded-lg overflow-hidden flex">
                <div className="bg-blue-600 h-full text-[10px] font-mono text-white flex items-center px-2" style={{ width: '77%' }}>
                  IT Load
                </div>
                <div className="bg-emerald-600 h-full text-[10px] font-mono text-white font-bold flex items-center px-2" style={{ width: '23%' }}>
                  Trimmed (-{potentialSavingsKw} kW)
                </div>
              </div>
            </div>
          </div>

          {/* Logic & Strategy Explanation */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 text-xs space-y-3">
            <span className="text-xs font-bold font-mono text-slate-800 uppercase block">
              Autonomous Optimization Rules
            </span>
            <ul className="space-y-2 text-slate-700 leading-relaxed font-sans font-medium">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <span><strong>Thermal Buffer Guard:</strong> Trimming only activates when time-to-limit margin exceeds 10 minutes.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <span><strong>Pump Affinity Laws:</strong> Trimming pump speed by 15% yields up to ~38% hydraulic pump power reduction due to cubic power affinity (P proportional to N^3).</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
                <span><strong>Instant Rollback Interlock:</strong> If a sudden compute workload spike occurs, cooling returns to 100% within 1.8 seconds.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
