import React from 'react';
import { ShieldCheck, AlertTriangle, Flame, Clock } from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const ThermalGauge: React.FC = () => {
  const { 
    overallThermalHealthPct, 
    overallRiskLevel, 
    overallThermalMarginFormatted,
    activeScenario 
  } = useSimulation();

  // Circular gauge geometry
  const size = 220;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  // Use a 270-degree arc gauge
  const arcLength = circumference * 0.75;
  const strokeDashoffset = arcLength - (overallThermalHealthPct / 100) * arcLength;

  let colorClass = '#10b981'; // Emerald
  let bgBadgeClass = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  let healthLabel = 'EXCELLENT';

  if (overallThermalHealthPct < 45 || overallRiskLevel === 'CRITICAL') {
    colorClass = '#e11d48'; // Rose/Red
    bgBadgeClass = 'bg-rose-50 text-rose-800 border-rose-200 animate-pulse';
    healthLabel = 'CRITICAL RISK';
  } else if (overallThermalHealthPct < 70 || overallRiskLevel === 'ELEVATED' || overallRiskLevel === 'MODERATE') {
    colorClass = '#d97706'; // Amber
    bgBadgeClass = 'bg-amber-50 text-amber-800 border-amber-200';
    healthLabel = 'MODERATE';
  } else if (overallThermalHealthPct < 85) {
    colorClass = '#0284c7'; // Cyan/Sky
    bgBadgeClass = 'bg-cyan-50 text-cyan-800 border-cyan-200';
    healthLabel = 'GOOD';
  }

  return (
    <div className="relative p-6 rounded-2xl glass-panel flex flex-col items-center justify-between border border-slate-200 shadow-sm bg-white">
      <div className="w-full flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-wider text-slate-800 uppercase font-mono">
              Overall Thermal Health
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">Composite Heterogeneous Index</p>
          </div>
        </div>
        <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
          PHYSICS MODEL
        </span>
      </div>

      {/* SVG Arc Gauge */}
      <div className="relative flex items-center justify-center my-2">
        <svg width={size} height={size} className="transform -rotate-135">
          {/* Background Track in Light Theme */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          {/* Animated Active Gauge */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colorClass}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <div className="text-4xl font-extrabold font-mono tracking-tight text-slate-900 flex items-baseline">
            <span>{overallThermalHealthPct}</span>
            <span className="text-xl text-slate-500 font-medium ml-0.5">%</span>
          </div>
          <span 
            className={`text-xs font-bold font-mono tracking-wider uppercase px-3 py-0.5 rounded-full mt-1 border ${bgBadgeClass}`}
          >
            {healthLabel}
          </span>
        </div>
      </div>

      {/* Metric Cards Footer */}
      <div className="w-full grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1 uppercase font-bold">
            <AlertTriangle className="w-3 h-3 text-cyan-600" />
            <span>Overall Risk</span>
          </div>
          <div className="text-sm font-bold font-mono text-slate-800 mt-1">
            {overallRiskLevel}
          </div>
        </div>

        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1 uppercase font-bold">
            <Clock className="w-3 h-3 text-cyan-600" />
            <span>Thermal Margin</span>
          </div>
          <div className="text-sm font-bold font-mono text-cyan-700 mt-1">
            {overallThermalMarginFormatted}
          </div>
        </div>
      </div>
    </div>
  );
};
