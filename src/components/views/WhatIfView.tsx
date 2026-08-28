import React from 'react';
import { 
  SlidersHorizontal, 
  Cpu, 
  Wind, 
  Radio, 
  Droplet, 
  Zap, 
  RotateCcw, 
  AlertTriangle, 
  ShieldCheck, 
  ShieldAlert,
  ArrowRight,
  TrendingDown,
  Layers
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const WhatIfView: React.FC = () => {
  const { 
    zones, 
    selectedZoneId, 
    whatIfParams, 
    setWhatIfParams, 
    whatIfResults 
  } = useSimulation();

  const zone = zones[selectedZoneId] || zones['zone-b'];
  const current = zone.current;

  const handleReset = () => {
    setWhatIfParams({
      itWorkload: zone.config.nominalWorkload,
      fanSpeed: 70,
      pumpSpeed: 75,
      coolingCapacity: 100,
      flowRate: zone.config.nominalFlowRate,
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                WHAT-IF THERMAL & ENERGY ANALYZER
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Instantaneous Multi-Variable Physics Counterfactual Simulator
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Adjust operational sliders in real time to simulate complex thermodynamic shifts. Instantly observe predicted die temperatures, thermal margin time headroom, risk levels, and power consumption before applying setpoints in production.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-mono font-bold text-slate-700 transition-colors shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reset Sliders to Nominal</span>
        </button>
      </div>

      {/* Main Grid: Sliders Controls (Left) vs Real-Time Comparison (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Sliders (5 cols) */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-5">
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center justify-between border-b border-slate-100 pb-3">
            <span>Operational Control Variables</span>
            <span className="text-[10px] text-blue-700 font-mono font-bold">INSTANT RECALCULATION</span>
          </h3>

          {/* Slider 1: IT / GPU Workload */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-700 font-semibold flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-blue-600" />
                <span>IT / GPU Workload</span>
              </span>
              <span className="font-bold text-blue-800 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                {whatIfParams.itWorkload}%
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={whatIfParams.itWorkload}
              onChange={(e) => setWhatIfParams((p) => ({ ...p, itWorkload: Number(e.target.value) }))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-medium">
              <span>20% (Idle)</span>
              <span>65% (Nominal)</span>
              <span>100% (Full Burst)</span>
            </div>
          </div>

          {/* Slider 2: Fan Speed */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-700 font-semibold flex items-center gap-1.5">
                <Wind className="w-3.5 h-3.5 text-emerald-600" />
                <span>CRAH / Server Fan Speed</span>
              </span>
              <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                {whatIfParams.fanSpeed}%
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={whatIfParams.fanSpeed}
              onChange={(e) => setWhatIfParams((p) => ({ ...p, fanSpeed: Number(e.target.value) }))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-medium">
              <span>20% (Min Acoustic)</span>
              <span>70% (Standard)</span>
              <span>100% (Max CFM)</span>
            </div>
          </div>

          {/* Slider 3: Pump Speed */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-700 font-semibold flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-indigo-600" />
                <span>CDU Primary Pump Speed</span>
              </span>
              <span className="font-bold text-indigo-800 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                {whatIfParams.pumpSpeed}%
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="100"
              step="1"
              value={whatIfParams.pumpSpeed}
              onChange={(e) => setWhatIfParams((p) => ({ ...p, pumpSpeed: Number(e.target.value) }))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-medium">
              <span>20%</span>
              <span>75% (Optimum)</span>
              <span>100%</span>
            </div>
          </div>

          {/* Slider 4: Flow Rate */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-700 font-semibold flex items-center gap-1.5">
                <Droplet className="w-3.5 h-3.5 text-cyan-600" />
                <span>Secondary Loop Flow Rate</span>
              </span>
              <span className="font-bold text-cyan-800 bg-cyan-50 border border-cyan-200 px-2 py-0.5 rounded">
                {whatIfParams.flowRate} L/min
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="70"
              step="0.5"
              value={whatIfParams.flowRate}
              onChange={(e) => setWhatIfParams((p) => ({ ...p, flowRate: Number(e.target.value) }))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-cyan-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-medium">
              <span>10 L/m (Restricted)</span>
              <span>42.5 L/m</span>
              <span>70 L/m (High Flow)</span>
            </div>
          </div>

          {/* Slider 5: Cooling Capacity */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-slate-700 font-semibold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>Chiller Plant Supply Capacity</span>
              </span>
              <span className="font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                {whatIfParams.coolingCapacity}%
              </span>
            </div>
            <input
              type="range"
              min="40"
              max="120"
              step="5"
              value={whatIfParams.coolingCapacity}
              onChange={(e) => setWhatIfParams((p) => ({ ...p, coolingCapacity: Number(e.target.value) }))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600"
            />
            <div className="flex justify-between text-[10px] font-mono text-slate-500 font-medium">
              <span>40% (Curtailment)</span>
              <span>100% (Design)</span>
              <span>120% (Overdrive)</span>
            </div>
          </div>
        </div>

        {/* Right Column: CURRENT vs SIMULATED Side-by-Side Comparison (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* CURRENT STATE CARD */}
            <div className="glass-panel p-5 rounded-2xl border border-slate-200 space-y-4 bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider">
                  CURRENT (LIVE TELEMETRY)
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  BASELINE
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Current Temperature</span>
                  <div className="text-2xl font-bold font-mono text-slate-900">
                    {current.temperature.toFixed(1)} <span className="text-sm font-normal text-slate-500">°C</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Current Thermal Margin</span>
                  <div className="text-2xl font-bold font-mono text-blue-700">
                    {current.thermalMarginFormatted}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Current Energy Draw</span>
                  <div className="text-2xl font-bold font-mono text-slate-800">
                    {current.powerKw.toFixed(2)} <span className="text-sm font-normal text-slate-500">kW</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Risk Assessment</span>
                  <div className="text-sm font-bold font-mono text-emerald-700 mt-0.5">
                    {zone.riskLevel}
                  </div>
                </div>
              </div>
            </div>

            {/* SIMULATED STATE CARD */}
            <div className={`glass-panel p-5 rounded-2xl border space-y-4 transition-all shadow-sm ${
              whatIfResults.riskLevel === 'CRITICAL'
                ? 'border-rose-300 bg-rose-50/40'
                : 'border-blue-300 bg-blue-50/30 ring-2 ring-blue-500/20'
            }`}>
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold font-mono text-blue-800 uppercase tracking-wider">
                  SIMULATED (WHAT-IF RESULT)
                </span>
                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                  whatIfResults.riskLevel === 'CRITICAL' ? 'bg-rose-600 text-white' : 'bg-blue-600 text-white'
                }`}>
                  COUNTERFACTUAL
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Simulated Temperature</span>
                  <div className="text-2xl font-bold font-mono text-slate-900 flex items-baseline gap-2">
                    <span>{whatIfResults.temperature}°C</span>
                    <span className={`text-xs font-mono font-bold ${
                      whatIfResults.temperature > current.temperature ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      ({whatIfResults.temperature > current.temperature ? '+' : ''}
                      {(whatIfResults.temperature - current.temperature).toFixed(1)}°C)
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Simulated Thermal Margin</span>
                  <div className={`text-2xl font-bold font-mono ${
                    whatIfResults.riskLevel === 'CRITICAL' ? 'text-rose-600' : 'text-blue-700'
                  }`}>
                    {whatIfResults.thermalMarginFormatted}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Simulated Total Energy</span>
                  <div className="text-2xl font-bold font-mono text-slate-900 flex items-baseline gap-2">
                    <span>{whatIfResults.energyConsumptionKw} kW</span>
                    <span className={`text-xs font-mono font-bold ${
                      whatIfResults.energyConsumptionKw > current.powerKw ? 'text-rose-700' : 'text-emerald-700'
                    }`}>
                      ({whatIfResults.energyConsumptionKw > current.powerKw ? '+' : ''}
                      {(whatIfResults.energyConsumptionKw - current.powerKw).toFixed(2)} kW)
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono font-bold text-slate-500 uppercase block">Simulated Risk & PUE</span>
                  <div className="flex items-center justify-between text-xs font-mono mt-0.5">
                    <span className={`font-bold ${
                      whatIfResults.riskLevel === 'CRITICAL' ? 'text-rose-700' : 'text-emerald-700'
                    }`}>
                      {whatIfResults.riskLevel}
                    </span>
                    <span className="text-slate-600 font-bold">PUE: {whatIfResults.pue} | COP: {whatIfResults.cop}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Safety Violations Warning Callout */}
          {whatIfResults.safetyViolations.length > 0 ? (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-xs font-mono text-rose-900 space-y-1.5 shadow-sm">
              <div className="flex items-center gap-2 text-rose-700 font-bold">
                <ShieldAlert className="w-4 h-4" />
                <span>SAFETY CONSTRAINTS WOULD BLOCK THIS CONFIGURATION:</span>
              </div>
              <ul className="list-disc list-inside space-y-0.5 text-[11px] text-rose-800 font-medium">
                {whatIfResults.safetyViolations.map((v, i) => (
                  <li key={i}>{v}</li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-mono text-emerald-900 flex items-center gap-2 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 font-bold" />
              <span className="font-bold">Simulated parameters satisfy all ASME B31.3 & ASHRAE safety constraints.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
