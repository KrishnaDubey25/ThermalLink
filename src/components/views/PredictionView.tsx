import React, { useState } from 'react';
import { 
  TrendingUp, 
  Clock, 
  Brain, 
  ShieldAlert, 
  Sliders, 
  Info, 
  Activity, 
  Cpu, 
  Droplet,
  ChevronRight
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { ZoneId } from '../../types';

export const PredictionView: React.FC = () => {
  const { zones, forecasts, selectedZoneId, setSelectedZoneId } = useSimulation();
  const [modelType, setModelType] = useState<'PINN' | 'LSTM' | 'ARIMAX'>('PINN');

  const zone = zones[selectedZoneId] || zones['zone-b'];
  const forecast = forecasts[selectedZoneId] || [];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                THERMAL MARGIN FORECAST ENGINE
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Multi-Horizon Physics-Informed Predictive Modeling
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Dynamically calculates time-to-limit degradation paths across NOW, +5 MIN, +10 MIN, +15 MIN, and +30 MIN horizons. When compute workload surges or hydraulic flow drops, predictive margin contracts in real time.
          </p>
        </div>

        {/* Model Architecture Selector */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col gap-1.5">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider">
            Predictive Model Backend
          </span>
          <div className="flex items-center gap-1">
            {(['PINN', 'LSTM', 'ARIMAX'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setModelType(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
                  modelType === m
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                {m === 'PINN' ? 'PINN (Physics)' : m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Zone Switcher */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500 font-semibold font-mono">Target Subsystem:</span>
        {(['zone-a', 'zone-b', 'zone-c'] as const).map((zid) => (
          <button
            key={zid}
            onClick={() => setSelectedZoneId(zid)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors ${
              selectedZoneId === zid
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {zones[zid].config.name}
          </button>
        ))}
      </div>

      {/* Main Forecast Horizon Matrix Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {forecast.map((pt, idx) => {
          const isCritical = pt.riskLevel === 'CRITICAL';
          const isElevated = pt.riskLevel === 'ELEVATED' || pt.riskLevel === 'MODERATE';
          return (
            <div
              key={idx}
              className={`glass-panel p-5 rounded-2xl border transition-all flex flex-col justify-between shadow-sm ${
                idx === 0
                  ? 'border-blue-500 ring-2 ring-blue-500/20 bg-blue-50/40'
                  : isCritical
                  ? 'border-rose-300 bg-rose-50/40'
                  : isElevated
                  ? 'border-amber-200 bg-amber-50/30'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold font-mono text-blue-700">
                    {pt.timeLabel}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                    isCritical ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                    isElevated ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                    'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}>
                    {pt.riskLevel}
                  </span>
                </div>

                <div className="mt-2">
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                    Predicted Margin
                  </span>
                  <div className={`text-2xl font-extrabold font-mono mt-0.5 ${
                    isCritical ? 'text-rose-600 animate-pulse' : 'text-slate-900'
                  }`}>
                    {pt.predictedMarginFormatted}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 space-y-1 text-xs font-mono">
                  <div className="flex justify-between text-slate-500 font-medium">
                    <span>Projected Temp:</span>
                    <span className="text-slate-900 font-bold">{pt.predictedTemp}°C</span>
                  </div>
                  <div className="flex justify-between text-slate-500 font-medium">
                    <span>Safety Limit:</span>
                    <span className="text-rose-600 font-bold">03m 00s</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-[10px]">
                    <span>95% Confidence:</span>
                    <span className="text-slate-600 font-medium">±{Math.round((pt.upperMarginSec - pt.lowerMarginSec) / 120)}m</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-slate-100">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isCritical ? 'bg-rose-500' : isElevated ? 'bg-amber-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(10, (pt.predictedMarginSec / 900) * 100))}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Visual Forecast Comparison Chart */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <span>Horizon Slew Trajectory vs Safety Hard Floor</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Differential equation: dT/dt = (Q_gen - Q_cool) / C_th, extrapolating time until thermal limit
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono font-semibold">
            <span className="text-blue-600">● Predicted Headroom Path</span>
            <span className="text-rose-600">--- Minimum Safety Limit (180s)</span>
          </div>
        </div>

        {/* SVG Forecast Step Visualizer */}
        <div className="h-56 bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center justify-center">
          <svg viewBox="0 0 800 200" className="w-full h-full overflow-visible">
            {/* Safety Floor Line */}
            <line x1="50" y1="160" x2="750" y2="160" stroke="#e11d48" strokeWidth="2" strokeDasharray="4 4" />
            <text x="760" y="164" fill="#e11d48" fontSize="10" fontWeight="bold" fontFamily="JetBrains Mono">CRITICAL LIMIT (3m)</text>

            {/* Warning Threshold Line */}
            <line x1="50" y1="100" x2="750" y2="100" stroke="#f59e0b" strokeWidth="1" strokeDasharray="3 3" opacity="0.8" />
            <text x="760" y="104" fill="#b45309" fontSize="10" fontWeight="bold" fontFamily="JetBrains Mono">WARNING (10m)</text>

            {/* Forecast Line */}
            {(() => {
              const pts = forecast.map((f, i) => {
                const x = 80 + i * 160;
                // scale margin 0-1200s to y 170-30
                const y = Math.max(30, Math.min(170, 180 - (f.predictedMarginSec / 1200) * 150));
                return { x, y, label: f.timeLabel, margin: f.predictedMarginFormatted };
              });

              const pathStr = pts.reduce((acc, p, idx) => {
                if (idx === 0) return `M ${p.x} ${p.y}`;
                const prev = pts[idx - 1];
                return `${acc} C ${prev.x + 80} ${prev.y}, ${p.x - 80} ${p.y}, ${p.x} ${p.y}`;
              }, '');

              return (
                <g>
                  {/* Trajectory path */}
                  <path d={pathStr} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" />
                  {/* Dots & Labels */}
                  {pts.map((p, i) => (
                    <g key={i}>
                      <circle cx={p.x} cy={p.y} r="6" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <text x={p.x} y={p.y - 14} fill="#0f172a" fontSize="11" fontWeight="bold" textAnchor="middle" fontFamily="JetBrains Mono">
                        {p.margin}
                      </text>
                      <text x={p.x} y="195" fill="#475569" fontSize="10" fontWeight="bold" textAnchor="middle" fontFamily="JetBrains Mono">
                        {p.label}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}
          </svg>
        </div>
      </div>
    </div>
  );
};
