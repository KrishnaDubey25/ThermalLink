import React, { useState } from 'react';
import { 
  Activity, 
  Cpu, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  Radio, 
  ShieldCheck, 
  AlertTriangle,
  Zap,
  Flame,
  Sparkles,
  Waves,
  Info,
  X,
  ExternalLink
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const Header: React.FC = () => {
  const { 
    isRunning, 
    toggleSimulation, 
    resetSimulation, 
    tickSpeed, 
    setTickSpeed, 
    lastUpdated, 
    activeScenario, 
    overallRiskLevel,
    hardwareMode,
    toggleHardwareMode
  } = useSimulation();

  const [showDisclaimerModal, setShowDisclaimerModal] = useState(false);

  const formattedTime = lastUpdated.toLocaleTimeString('en-US', { hour12: false });
  const formattedDate = lastUpdated.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const getRiskBadge = () => {
    switch (overallRiskLevel) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200 animate-pulse shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            CRITICAL THERMAL RISK
          </span>
        );
      case 'ELEVATED':
      case 'MODERATE':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 shadow-sm">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            ELEVATED MARGIN DEVIATION
          </span>
        );
      case 'LOW':
      case 'SAFE':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            ALL ZONES NOMINAL
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-30 flex flex-col w-full bg-white/95 border-b border-slate-200 shadow-sm backdrop-blur-md">
      {/* 1. CRISP WHITE & BLUE DEMO MODE & SIMULATED SENSORS DISCLAIMER BANNER */}
      <div className="w-full bg-blue-50/90 border-b border-blue-200 px-4 py-2 flex flex-wrap items-center justify-between text-xs gap-2 text-slate-800">
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Animated Demo Mode Pill in Blue */}
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-blue-600 text-white font-mono font-extrabold text-[11px] shadow-xs tracking-wider uppercase">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-300 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <span>DEMO MODE ACTIVE</span>
          </div>

          <div className="flex items-center gap-2 text-slate-700 font-medium text-[11px]">
            <span className="font-extrabold tracking-wide uppercase bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-mono border border-blue-200">
              SIMULATED SENSORS NOTICE:
            </span>
            <span className="text-slate-700 font-medium">
              Physical hardware sensors are not currently connected. All displayed telemetry and metrics are simulated in real time via CFD physics.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => setShowDisclaimerModal(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-white hover:bg-blue-100/60 text-blue-700 transition-all border border-blue-200 shadow-xs"
          >
            <Info className="w-3.5 h-3.5 text-blue-600" />
            <span>Disclaimer Details</span>
          </button>

          <button 
            onClick={toggleHardwareMode}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono font-bold transition-all bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-xs"
            title="Toggle simulated sensor connector vs mock ESP32 Edge Gateway"
          >
            <Radio className={`w-3.5 h-3.5 ${hardwareMode ? 'text-emerald-600 animate-pulse' : 'text-blue-600'}`} />
            <span>{hardwareMode ? 'ESP32 Gateway: MOCK ONLINE' : '1D Physics Solver: ACTIVE'}</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR WITH FRESH LOGO */}
      <div className="px-6 py-3 flex flex-wrap items-center justify-between gap-4 bg-white">
        {/* Left: Fresh New Logo & Tagline */}
        <div className="flex items-center gap-3.5">
          {/* Modern Geometric Logo Icon */}
          <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 p-0.5 shadow-md shadow-cyan-500/20 group">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 via-transparent to-blue-500/30 opacity-70" />
              <div className="relative flex items-center justify-center">
                <Waves className="w-5 h-5 text-cyan-400 transform -rotate-12" />
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-cyan-300 ring-2 ring-slate-900 animate-pulse" />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 font-mono flex items-center">
                <span>THERMA</span>
                <span className="text-blue-700">LINK</span>
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-600 mx-1"></span>
              </h1>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider bg-blue-50 text-blue-800 border border-blue-200">
                PRO v1.4
              </span>
            </div>
            <p className="text-xs text-slate-600 font-medium hidden md:block">
              Intelligent Thermal Headroom, Load Balancer & Energy Optimization
            </p>
          </div>
        </div>

        {/* Right: Simulation Controls, System State & Clock */}
        <div className="flex items-center gap-3">
          {/* Risk Level Badge */}
          {getRiskBadge()}

          {/* Quick Simulation Ticker Controls in Light Theme */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-1 shadow-sm">
            <button
              onClick={toggleSimulation}
              className={`p-2 rounded-lg transition-all ${
                isRunning 
                  ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' 
                  : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
              }`}
              title={isRunning ? 'Pause Simulation Engine' : 'Start Simulation Engine'}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={resetSimulation}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-colors"
              title="Reset Simulation to Nominal Parameters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <div className="h-4 w-px bg-slate-200 mx-0.5" />

            <div className="flex items-center gap-1 text-[11px] font-mono px-1.5">
              <span className="text-slate-500 text-[10px] font-semibold">SPEED:</span>
              {[1, 2, 5].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setTickSpeed(speed)}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-colors ${
                    tickSpeed === speed
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                  }`}
                >
                  {speed}x
                </button>
              ))}
            </div>
          </div>

          {/* Live Date & Time Display */}
          <div className="hidden lg:flex flex-col items-end pl-3 border-l border-slate-200 text-right">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-800">
              <Clock className="w-3.5 h-3.5 text-blue-700" />
              <span>{formattedTime}</span>
              <span className="text-[10px] text-slate-400 font-normal">UTC</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono font-medium">{formattedDate}</span>
          </div>
        </div>
      </div>

      {/* Interactive Modal for Full Demo & Sensor Disclaimer */}
      {showDisclaimerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white max-w-xl w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-blue-900 font-mono font-bold">
                <Info className="w-5 h-5 text-blue-600" />
                <span className="text-sm uppercase tracking-wide">PROTOTYPE SENSOR & DEMO DISCLAIMER</span>
              </div>
              <button
                onClick={() => setShowDisclaimerModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700 leading-relaxed font-sans">
              <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-blue-950 font-medium">
                <strong>“Physical hardware sensors are not currently connected to this prototype. All displayed sensor values and thermal headroom predictions are simulated data for demonstrating the THERMALINK software intelligence workflow.”</strong>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold font-mono text-slate-900 text-xs uppercase">How the Simulation Engine Works:</h4>
                <ul className="list-disc pl-5 space-y-1 text-slate-600 font-medium">
                  <li><strong>Thermodynamic Conservation:</strong> Employs 1D lumped-parameter thermal differential equations (<code className="bg-slate-100 px-1 py-0.5 rounded text-blue-700 font-mono">dT/dt = (Q_gen - Q_cool) / C_th</code>) with thermal mass inertia.</li>
                  <li><strong>Heterogeneous Topologies:</strong> Simulates air-cooled CRAHs, direct liquid-to-chip CDU manifolds, and rear-door heat exchangers (RDHx) simultaneously.</li>
                  <li><strong>Deterministic Safety Layer:</strong> All AI recommendations are gated against hard ASME B31.3 pressure & ASHRAE TC 9.9 thermal limits.</li>
                  <li><strong>Interactive Scenarios:</strong> Use the demo scenario bar at the bottom to inject flow restrictions, GPU surges, or pump vibration anomalies in real time.</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                onClick={() => setShowDisclaimerModal(false)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs transition-colors shadow-sm"
              >
                Understood & Close
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
