import React from 'react';
import { 
  Wrench, 
  Activity, 
  AlertTriangle, 
  ShieldCheck, 
  Clock, 
  Radio, 
  Wind, 
  Droplet, 
  Layers, 
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { Sparkline } from '../common/Sparkline';
import { MaintenanceAsset, ComponentStatus } from '../../types';

export const MaintenanceView: React.FC = () => {
  const { maintenanceAssets, zones } = useSimulation();

  const getStatusBadge = (status: ComponentStatus) => {
    switch (status) {
      case 'HIGH RISK':
        return <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-rose-100 text-rose-800 border border-rose-200">HIGH RISK</span>;
      case 'DEGRADING':
        return <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">DEGRADING</span>;
      case 'WATCH':
        return <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-blue-100 text-blue-800 border border-blue-200">WATCH</span>;
      case 'NORMAL':
      default:
        return <span className="px-2.5 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">NORMAL</span>;
    }
  };

  const getAssetIcon = (type: MaintenanceAsset['type']) => {
    switch (type) {
      case 'PUMP': return <Radio className="w-5 h-5 text-indigo-600" />;
      case 'FAN': return <Wind className="w-5 h-5 text-emerald-600" />;
      case 'HEAT_EXCHANGER': return <Layers className="w-5 h-5 text-blue-600" />;
      case 'CDU': return <Droplet className="w-5 h-5 text-cyan-600" />;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                PREDICT BEFORE FAILURE — MAINTENANCE INTELLIGENCE
              </h1>
              <span className="text-xs font-mono font-bold text-purple-700 uppercase tracking-wider">
                Condition-Based Mechanical & Thermal Degradation Monitoring
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Continuously calculates Remaining Useful Life (RUL) and mechanical wear for critical data centre cooling equipment using multi-modal vibration spectral harmonics, flow anomalies, and thermal fouling indices.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-right">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Monitored Assets
          </span>
          <div className="text-2xl font-extrabold font-mono text-slate-900 mt-0.5">
            4 CRITICAL UNITS
          </div>
          <span className="text-[10px] text-emerald-700 font-mono font-bold">100% Telemetry Coverage</span>
        </div>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {maintenanceAssets.map((asset) => {
          const isHighRisk = asset.status === 'HIGH RISK';
          const isDegrading = asset.status === 'DEGRADING';
          const lineColor = isHighRisk ? '#e11d48' : isDegrading ? '#d97706' : '#059669';

          return (
            <div
              key={asset.id}
              className={`glass-panel p-6 rounded-2xl border transition-all space-y-4 shadow-sm ${
                isHighRisk
                  ? 'border-rose-300 bg-rose-50/40'
                  : 'border-slate-200 bg-white hover:border-blue-200'
              }`}
            >
              {/* Asset Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    {getAssetIcon(asset.type)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold font-mono text-slate-900">
                      {asset.name}
                    </h3>
                    <span className="text-xs text-slate-500 font-mono font-semibold">{asset.zone}</span>
                  </div>
                </div>
                {getStatusBadge(asset.status)}
              </div>

              {/* Health Gauge & Metric Columns */}
              <div className="grid grid-cols-3 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center font-mono text-xs">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Health Score</span>
                  <span className={`text-xl font-extrabold block mt-0.5 ${
                    asset.healthScore < 60 ? 'text-rose-600' : asset.healthScore < 80 ? 'text-amber-600' : 'text-emerald-700'
                  }`}>
                    {asset.healthScore}%
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Vibration RMS</span>
                  <span className="text-base font-bold text-slate-900 block mt-0.5">
                    {asset.vibrationRms.toFixed(2)} mm/s
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-slate-500 font-bold block uppercase">Est. Remaining RUL</span>
                  <span className="text-base font-bold text-blue-700 block mt-0.5">
                    ~{asset.mtbfHoursRemaining} hrs
                  </span>
                </div>
              </div>

              {/* Degradation Trend Curve */}
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 font-bold mb-1">
                  <span>HEALTH DEGRADATION TRAJECTORY (7-POINT TREND)</span>
                  <span className="text-slate-700">{asset.healthScore}% CURRENT</span>
                </div>
                <Sparkline data={asset.degradationTrend} height={42} color={lineColor} min={40} max={100} />
              </div>

              {/* Recommended Maintenance Action */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono text-slate-700">
                <span className="text-[10px] text-slate-500 uppercase tracking-wider block font-bold">
                  Recommended Maintenance Action:
                </span>
                <p className="text-slate-900 mt-1 font-sans font-medium">{asset.recommendedAction}</p>
              </div>

              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 font-medium pt-1">
                <span>Operating Hours: {asset.operatingHours}h</span>
                <span>Last Calibrated: {asset.lastService}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
