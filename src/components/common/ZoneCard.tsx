import React from 'react';
import { 
  Wind, 
  Droplets, 
  Layers, 
  TrendingUp, 
  Clock, 
  AlertTriangle, 
  ShieldCheck, 
  ChevronRight,
  Cpu,
  Gauge
} from 'lucide-react';
import { ZoneState } from '../../types';
import { Sparkline } from './Sparkline';

interface ZoneCardProps {
  zone: ZoneState;
  onSelect?: () => void;
  isSelected?: boolean;
}

export const ZoneCard: React.FC<ZoneCardProps> = ({ zone, onSelect, isSelected }) => {
  const { config, current, history, riskLevel, status, rateOfChange } = zone;

  const getZoneIcon = () => {
    switch (config.id) {
      case 'zone-a':
        return <Wind className="w-4 h-4 text-emerald-600" />;
      case 'zone-b':
        return <Droplets className="w-4 h-4 text-cyan-600" />;
      case 'zone-c':
        return <Layers className="w-4 h-4 text-blue-600" />;
    }
  };

  const getRiskBadge = () => {
    switch (riskLevel) {
      case 'CRITICAL':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-rose-50 text-rose-700 border border-rose-200 animate-pulse">
            CRITICAL RISK
          </span>
        );
      case 'ELEVATED':
      case 'MODERATE':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-50 text-amber-800 border border-amber-200">
            {riskLevel} RISK
          </span>
        );
      case 'LOW':
      case 'SAFE':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-50 text-emerald-800 border border-emerald-200">
            SAFE
          </span>
        );
    }
  };

  // Sparkline color based on risk
  const lineColor = riskLevel === 'CRITICAL' ? '#e11d48' : riskLevel === 'ELEVATED' ? '#d97706' : (config.accentColor || '#0284c7');
  const tempHistory = history.map((h) => h.temperature);

  return (
    <div
      onClick={onSelect}
      className={`glass-panel p-5 rounded-2xl transition-all duration-200 cursor-pointer relative overflow-hidden flex flex-col justify-between border bg-white shadow-sm ${
        isSelected
          ? 'border-cyan-500 ring-2 ring-cyan-400/40 shadow-md'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
      }`}
    >
      {/* Background Accent Bar */}
      <div 
        className="absolute top-0 left-0 right-0 h-1.5"
        style={{ backgroundColor: lineColor }}
      />

      {/* Top Card Header */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
              {getZoneIcon()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-slate-900 font-mono tracking-tight">
                  {config.name}
                </h4>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  {config.code}
                </span>
              </div>
              <span className="text-[10px] font-mono tracking-wider font-semibold text-slate-500 uppercase">
                {config.typeLabel}
              </span>
            </div>
          </div>
          {getRiskBadge()}
        </div>

        {/* Core Metrics Grid */}
        <div className="grid grid-cols-2 gap-3 my-3">
          {/* Temperature */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="text-[10px] text-slate-500 font-mono uppercase flex items-center justify-between font-bold">
              <span>Temperature</span>
              <span className="text-[10px] text-slate-400 font-normal">Max: {config.criticalTemp}°C</span>
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-extrabold font-mono text-slate-900">
                {current.temperature.toFixed(1)}
              </span>
              <span className="text-xs text-slate-500 font-mono">°C</span>
              <span className={`text-[11px] font-mono font-bold ml-auto ${rateOfChange > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {rateOfChange > 0 ? `+${rateOfChange.toFixed(2)}` : rateOfChange.toFixed(2)}°C/m
              </span>
            </div>
          </div>

          {/* Thermal Margin */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <div className="text-[10px] text-slate-500 font-mono uppercase flex items-center justify-between font-bold">
              <span>Thermal Margin</span>
              <Clock className="w-3 h-3 text-cyan-600" />
            </div>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-xl font-bold font-mono ${riskLevel === 'CRITICAL' ? 'text-rose-600 animate-pulse' : 'text-cyan-700'}`}>
                {current.thermalMarginFormatted}
              </span>
            </div>
          </div>
        </div>

        {/* Auxiliary Metrics (Flow & Load) */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 px-1 border-t border-b border-slate-100 font-mono bg-slate-50/50 rounded-lg">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-medium">
              {config.id === 'zone-a' ? 'Airflow' : 'Flow Rate'}
            </span>
            <span className="font-bold text-slate-800">
              {current.flowRate} {config.id === 'zone-a' ? 'CFM' : 'L/m'}
            </span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-medium">IT Workload</span>
            <span className="font-bold text-slate-800">{current.workloadPct}%</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-medium">Cooling kW</span>
            <span className="font-bold text-slate-800">{current.coolingEnergyKw} kW</span>
          </div>
        </div>

        {/* Live Sparkline Graph */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1 font-semibold">
            <span>REAL-TIME TEMPERATURE TELEMETRY</span>
            <span>{tempHistory.length} SAMPLES</span>
          </div>
          <Sparkline 
            data={tempHistory} 
            height={48} 
            color={lineColor}
            warningThreshold={config.warningTemp}
            criticalThreshold={config.criticalTemp}
          />
        </div>
      </div>

      {/* Footer Link */}
      <div className="mt-3 pt-2.5 flex items-center justify-between text-xs text-cyan-700 font-semibold border-t border-slate-100">
        <span className="text-[11px] text-slate-500 font-mono">Status: <strong className="text-slate-800">{status}</strong></span>
        <div className="flex items-center gap-0.5 hover:text-cyan-800">
          <span>Inspect Zone</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </div>
      </div>
    </div>
  );
};
