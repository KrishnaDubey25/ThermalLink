import React, { useState } from 'react';
import { 
  Activity, 
  Wind, 
  Droplets, 
  Layers, 
  Clock, 
  Gauge, 
  Thermometer, 
  Zap, 
  CloudRain, 
  Cpu, 
  AlertTriangle,
  ShieldCheck,
  SearchCheck,
  Lightbulb,
  Radio,
  ArrowDownCircle,
  ArrowUpCircle,
  Server,
  Sparkles,
  Info
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { LiveSensorGrid } from '../common/LiveSensorGrid';
import { Sparkline } from '../common/Sparkline';
import { ZoneId } from '../../types';

export const LiveMonitorView: React.FC = () => {
  const { 
    zones, 
    selectedZoneId, 
    setSelectedZoneId, 
    forecasts, 
    rootCause, 
    recommendations,
    hardwareMode,
    serverFleet,
    adjustServerWorkload,
    adjustServerCooling,
    autoBalanceFleet
  } = useSimulation();

  const [expandedServerId, setExpandedServerId] = useState<string | null>(null);

  const zone = zones[selectedZoneId] || zones['zone-b'];
  const forecast = forecasts[selectedZoneId] || [];
  const history = zone.history;
  const zoneServers = serverFleet.filter((s) => s.zoneId === selectedZoneId);

  const zoneTabs: { id: ZoneId; label: string; icon: React.ElementType; color: string }[] = [
    { id: 'zone-a', label: 'Zone A (Air Cooling)', icon: Wind, color: 'text-emerald-400' },
    { id: 'zone-b', label: 'Zone B (Liquid Cooling)', icon: Droplets, color: 'text-cyan-400' },
    { id: 'zone-c', label: 'Zone C (Hybrid Cooling)', icon: Layers, color: 'text-blue-400' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Zone Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold font-mono text-slate-900">
              Live Sensor & Telemetry Oscilloscope
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              High-frequency multi-signal streaming & physics state estimation
            </p>
          </div>
        </div>

        {/* Zone Selector Tabs */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
          {zoneTabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = selectedZoneId === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedZoneId(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-cyan-300' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Zone Overview Banner */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Cooling Architecture
          </span>
          <div className="text-lg font-bold font-mono text-slate-900 mt-0.5">
            {zone.config.name}
          </div>
          <span className="text-xs text-slate-500 font-mono font-semibold">{zone.config.code}</span>
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Thermal Margin
          </span>
          <div className="text-2xl font-extrabold font-mono text-cyan-700 mt-0.5">
            {zone.current.thermalMarginFormatted}
          </div>
          <span className="text-[10px] text-slate-500 font-medium">Rate: {zone.rateOfChange > 0 ? `+${zone.rateOfChange}` : zone.rateOfChange}°C/min</span>
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Current Risk State
          </span>
          <div className="mt-1">
            <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase inline-flex items-center gap-1.5 ${
              zone.riskLevel === 'CRITICAL' ? 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse' :
              zone.riskLevel === 'ELEVATED' ? 'bg-amber-50 text-amber-800 border border-amber-200' :
              'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}>
              <ShieldCheck className="w-3.5 h-3.5" />
              {zone.riskLevel} RISK ({zone.status})
            </span>
          </div>
          <span className="text-[10px] text-slate-500 mt-1 block font-medium">Headroom: {zone.thermalHeadroomTemp}°C</span>
        </div>

        <div>
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Data Stream Source
          </span>
          <div className="text-xs font-mono font-bold text-slate-800 mt-1 flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span>{hardwareMode ? 'MOCK ESP32 GATEWAY (MQTT)' : 'PHYSICS SIMULATOR (2000ms)'}</span>
          </div>
          <span className="text-[10px] text-slate-500 font-medium">35 historical buffers synchronized</span>
        </div>
      </div>

      {/* Live Sensors Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold font-mono text-slate-900 tracking-wider uppercase">
          Continuous Live Sensor Telemetry
        </h3>
        <LiveSensorGrid zone={zone} />
      </div>

      {/* Dual Waveform Oscilloscope: Temperature & Flow Dynamics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Graph 1: Continuous Temperature Trajectory */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-cyan-600" />
              <h4 className="text-xs font-bold font-mono text-slate-900 uppercase">
                Temperature (°C) Dynamic Envelope
              </h4>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono font-semibold">
              <span className="text-amber-600">-- Warning: {zone.config.warningTemp}°C</span>
              <span className="text-rose-600">-- Critical: {zone.config.criticalTemp}°C</span>
            </div>
          </div>
          <div className="h-44 bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col justify-between">
            <Sparkline 
              data={history.map(h => h.temperature)} 
              height={120} 
              color={zone.riskLevel === 'CRITICAL' ? '#ef4444' : '#0284c7'}
              warningThreshold={zone.config.warningTemp}
              criticalThreshold={zone.config.criticalTemp}
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-semibold pt-2 border-t border-slate-200">
              <span>-60s AGO</span>
              <span>-30s AGO</span>
              <span className="text-cyan-700 font-bold">CURRENT: {zone.current.temperature.toFixed(1)}°C</span>
            </div>
          </div>
        </div>

        {/* Graph 2: Coolant Flow & Pressure Telemetry */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold font-mono text-slate-900 uppercase">
                {zone.config.id === 'zone-a' ? 'Airflow Velocity (CFM)' : 'Coolant Flow Rate (L/min)'}
              </h4>
            </div>
            <span className="text-[11px] font-mono font-bold text-emerald-700">
              Nominal: {zone.config.nominalFlowRate} {zone.config.id === 'zone-a' ? 'CFM' : 'L/min'}
            </span>
          </div>
          <div className="h-44 bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col justify-between">
            <Sparkline 
              data={history.map(h => h.flowRate)} 
              height={120} 
              color="#10b981"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-semibold pt-2 border-t border-slate-200">
              <span>-60s AGO</span>
              <span>-30s AGO</span>
              <span className="text-emerald-700 font-bold">CURRENT: {zone.current.flowRate} {zone.config.id === 'zone-a' ? 'CFM' : 'L/min'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-Horizon Forecast Snapshot for Selected Zone */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-600" />
            <h4 className="text-xs font-bold font-mono text-slate-900 uppercase">
              Zone Forecast Trajectory (Physics Differential Model)
            </h4>
          </div>
          <span className="text-[10px] font-mono font-semibold text-slate-500">
            Safety Hard Limit: 03m 00s (180s)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {forecast.map((pt, idx) => (
            <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-500">
                <span className="font-bold text-slate-900">{pt.timeLabel}</span>
                <span className={pt.riskLevel === 'CRITICAL' ? 'text-rose-600 font-bold' : 'text-slate-600 font-semibold'}>
                  {pt.predictedTemp}°C
                </span>
              </div>
              <div className="text-xl font-bold font-mono text-cyan-700 mt-2">
                {pt.predictedMarginFormatted}
              </div>
              <div className="text-[10px] font-mono text-slate-500 mt-1 flex items-center justify-between font-semibold">
                <span>Margin Headroom</span>
                <span className={pt.riskLevel === 'CRITICAL' ? 'text-rose-600 font-bold' : 'text-emerald-700 font-bold'}>
                  {pt.riskLevel}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Granular Servers & Silicon Chip Dies in Selected Zone */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-cyan-600" />
            <div>
              <h3 className="text-sm font-bold font-mono text-slate-900">
                {zone.config.name} — Server Chassis & Silicon Chip Matrix
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Live junction temperatures, hotspot deviations, and automated workload modulation controls
              </p>
            </div>
          </div>

          <button
            onClick={() => autoBalanceFleet(selectedZoneId)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-bold transition-all shadow-sm active:scale-95"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Auto-Balance Zone Load</span>
          </button>
        </div>

        {/* Server Blades Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {zoneServers.map((server) => {
            const isExpanded = expandedServerId === server.id;
            const isNeedThrottle = server.actionRequirement.type === 'THROTTLE_REQUIRED';
            const isCanBoost = server.actionRequirement.type === 'BOOST_AVAILABLE';

            return (
              <div
                key={server.id}
                className={`p-4 rounded-2xl border bg-white shadow-sm transition-all ${
                  isNeedThrottle
                    ? 'border-rose-300 ring-1 ring-rose-200'
                    : isCanBoost
                    ? 'border-emerald-300 ring-1 ring-emerald-200'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-900">{server.id}</span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {server.rackId} • {server.uPosition}
                      </span>
                    </div>
                    <span className="text-xs text-slate-700 font-semibold block mt-0.5">{server.name}</span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      isNeedThrottle
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : isCanBoost
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                    }`}
                  >
                    {server.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Requirement Banner */}
                <div
                  className={`mt-2.5 p-2.5 rounded-xl text-xs font-mono flex items-start gap-2 ${
                    isNeedThrottle
                      ? 'bg-rose-50 text-rose-900 border border-rose-200'
                      : isCanBoost
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-slate-50 text-slate-800 border border-slate-200'
                  }`}
                >
                  {isNeedThrottle ? (
                    <ArrowDownCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
                  ) : isCanBoost ? (
                    <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : null}
                  <div>
                    <span className="font-bold">{server.actionRequirement.label}</span>
                    <span className="text-[11px] text-slate-600 font-medium block mt-0.5">{server.actionRequirement.reason}</span>
                  </div>
                </div>

                {/* Metric Summary */}
                <div className="grid grid-cols-4 gap-2 text-center mt-3 bg-slate-50 p-2 rounded-xl border border-slate-200 text-[11px] font-mono">
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block">HOTSPOT</span>
                    <span className={`font-bold ${isNeedThrottle ? 'text-rose-600' : 'text-slate-900'}`}>{server.maxDieTemp}°C</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block">MARGIN</span>
                    <span className="text-cyan-700 font-bold">{server.thermalMarginFormatted}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block">WORKLOAD</span>
                    <span className="text-slate-900 font-bold">{server.workloadPct}%</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-500 font-bold block">POWER</span>
                    <span className="text-slate-800 font-bold">{server.totalPowerKw} kW</span>
                  </div>
                </div>

                {/* Direct Action Buttons */}
                <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => adjustServerWorkload(server.id, -10)}
                      className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-mono font-bold active:scale-95 transition-colors"
                      title="Throttle workload by -10%"
                    >
                      Throttle (-10%)
                    </button>
                    <button
                      onClick={() => adjustServerWorkload(server.id, +10)}
                      className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-mono font-bold active:scale-95 transition-colors"
                      title="Boost workload by +10%"
                    >
                      Boost (+10%)
                    </button>
                  </div>

                  <button
                    onClick={() => setExpandedServerId(isExpanded ? null : server.id)}
                    className="text-xs font-mono font-bold text-cyan-700 hover:text-cyan-800"
                  >
                    {isExpanded ? 'Hide Chips ▲' : `View ${server.chips.length} Chips ▼`}
                  </button>
                </div>

                {/* Expanded Chip Dies */}
                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-2 animate-fadeIn">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                      Chip Silicon Die Details:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {server.chips.map((chip) => (
                        <div
                          key={chip.id}
                          className={`p-2 rounded-xl border text-center font-mono text-xs ${
                            chip.status === 'HOTSPOT' || chip.status === 'CRITICAL'
                              ? 'bg-rose-50 border-rose-200 text-rose-900'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <div className="text-[9px] text-slate-500 truncate">{chip.id}</div>
                          <div className="font-bold text-slate-900 mt-0.5">{chip.dieTemp}°C</div>
                          <div className="text-[9px] text-slate-500 font-medium">{chip.powerWatts}W</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
