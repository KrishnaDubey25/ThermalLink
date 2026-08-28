import React from 'react';
import { 
  Settings as SettingsIcon, 
  Radio, 
  Cpu, 
  Sliders, 
  ShieldCheck, 
  Save, 
  RefreshCw, 
  RotateCcw,
  Zap,
  Info
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const SettingsView: React.FC = () => {
  const { 
    simulationSpeed, 
    setSimulationSpeed, 
    hardwareMode, 
    setHardwareMode,
    isPaused,
    setIsPaused,
    resetSimulation
  } = useSimulation();

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <SettingsIcon className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                SIMULATION & TELEMETRY INGESTION SETTINGS
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Edge Gateway Connector & Runtime Parameter Configuration
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Configure sampling rates, switch between internal physics simulation and external ESP32 MQTT edge connectors, and adjust global safety trip envelopes.
          </p>
        </div>

        <button
          onClick={resetSimulation}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold transition-colors border border-slate-200 shadow-sm"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restore Factory Defaults</span>
        </button>
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Section 1: Ingestion Data Source */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Radio className="w-5 h-5 text-blue-700" />
            <h3 className="text-sm font-bold font-mono text-slate-900 uppercase">
              Telemetry Ingestion Source
            </h3>
          </div>

          <div className="space-y-3">
            <div
              onClick={() => setHardwareMode(false)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                !hardwareMode
                  ? 'bg-blue-50/70 border-blue-300 ring-1 ring-blue-300'
                  : 'bg-slate-50 border-slate-200 hover:border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-slate-900">
                  Internal Physics Simulation Engine (Default)
                </span>
                {!hardwareMode && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-600 text-white">
                    ACTIVE
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Executes multi-loop 1D lumped-parameter thermal conservation with dynamic fault injection.
              </p>
            </div>

            <div
              onClick={() => setHardwareMode(true)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                hardwareMode
                  ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-300'
                  : 'bg-slate-50 border-slate-200 hover:border-blue-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-slate-900">
                  ESP32 Edge Gateway (MQTT / WebSockets Adapter)
                </span>
                {hardwareMode && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-600 text-white">
                    MOCK CONNECTED
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 font-medium mt-1">
                Listens for structured JSON sensor packets on topic `dc/cooling/+/telemetry` matching production schema.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Engine Loop Timing & Rate */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Cpu className="w-5 h-5 text-emerald-700" />
            <h3 className="text-sm font-bold font-mono text-slate-900 uppercase">
              Simulation Timing & Loop Controls
            </h3>
          </div>

          <div className="space-y-4 text-xs font-mono">
            {/* Speed Multiplier */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-600 font-medium">Simulation Update Cadence:</span>
                <span className="font-bold text-blue-700">{simulationSpeed}x (Interval: {Math.round(2000 / simulationSpeed)}ms)</span>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[0.5, 1, 2, 5].map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setSimulationSpeed(speed)}
                    className={`py-2 rounded-lg font-bold transition-colors ${
                      simulationSpeed === speed
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>

            {/* Pause / Resume Button */}
            <div className="pt-2">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className={`w-full py-2.5 rounded-xl font-bold transition-colors ${
                  isPaused
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm'
                    : 'bg-amber-600 hover:bg-amber-700 text-white shadow-sm'
                }`}
              >
                {isPaused ? '▶ Resume Physics Simulation Loop' : '⏸ Pause Live Simulation Stream'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
