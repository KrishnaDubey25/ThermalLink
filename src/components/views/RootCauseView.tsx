import React from 'react';
import { 
  SearchCheck, 
  AlertTriangle, 
  ShieldCheck, 
  Activity, 
  GitFork, 
  Zap, 
  Droplet, 
  Wind, 
  Gauge, 
  Info,
  CheckCircle2
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const RootCauseView: React.FC = () => {
  const { rootCause, zones, activeScenario } = useSimulation();

  const allPossibleCauses = [
    { name: 'Reduced Coolant Flow', desc: 'Hydraulic restriction, CDU pump slip, or closed valve', active: rootCause.mostLikelyCause === 'Reduced Coolant Flow' },
    { name: 'High IT/GPU Workload', desc: 'Compute load surge exceeding nominal dissipation threshold', active: rootCause.mostLikelyCause === 'High IT/GPU Workload' },
    { name: 'Increasing Pump Vibration', desc: 'Mechanical impeller cavitation or bearing race wear (ISO 10816)', active: rootCause.mostLikelyCause === 'Increasing Pump Vibration' },
    { name: 'Fan Degradation', desc: 'CRAH fan bank EC drive derate or intake filter restriction', active: rootCause.mostLikelyCause === 'Fan Degradation' },
    { name: 'Heat Exchanger Degradation', desc: 'Secondary plate fouling increasing thermal resistance R_th', active: rootCause.mostLikelyCause === 'Heat Exchanger Degradation' },
    { name: 'Pressure Abnormality', desc: 'Quick-disconnect micro-leak or expansion tank depressurization', active: rootCause.mostLikelyCause === 'Pressure Abnormality' },
    { name: 'Nominal Operating Conditions', desc: 'All physical thermal fluxes in dynamic equilibrium', active: rootCause.mostLikelyCause === 'Nominal Operating Conditions' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <SearchCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                ROOT CAUSE ANALYSIS (RCA) ENGINE
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Multi-Signal Physics Correlation & Diagnostic Inference
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            When thermal margin contracts, the physics correlation engine isolates the underlying mechanism across hydraulic, thermal, electrical, and mechanical domains.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-right min-w-[200px]">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Confidence Score
          </span>
          <div className="text-3xl font-extrabold font-mono text-blue-700 mt-0.5">
            {rootCause.confidencePct}%
          </div>
          <span className="text-[10px] text-emerald-700 font-mono font-bold">Bayesian Filter Validated</span>
        </div>
      </div>

      {/* Primary Diagnosis Card */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/60 via-white to-cyan-50/60 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-mono font-bold uppercase shadow-sm">
              PRIMARY DIAGNOSIS
            </span>
            <h2 className="text-xl font-bold font-mono text-slate-900">
              {rootCause.mostLikelyCause}
            </h2>
          </div>
          <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold uppercase ${
            rootCause.identified ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          }`}>
            {rootCause.identified ? 'ANOMALOUS DRIFT' : 'STEADY STATE'}
          </span>
        </div>

        <div className="p-4 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed space-y-2 shadow-sm">
          <p><strong className="text-blue-700 font-mono">System Observation: </strong>{rootCause.explanation}</p>
          <p><strong className="text-slate-500 font-mono">Thermodynamic Mechanism: </strong>{rootCause.physicsMechanism}</p>
        </div>

        {/* Affected Telemetry Signals Table */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold font-mono text-slate-800 uppercase tracking-wider">
            Correlated Deviating Signals
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {rootCause.affectedSignals.map((sig, i) => (
              <div key={i} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-800 truncate">{sig.name}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded uppercase font-bold ${
                    sig.severity === 'critical' ? 'bg-rose-100 text-rose-800 border border-rose-200' : sig.severity === 'warning' ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  }`}>
                    {sig.severity}
                  </span>
                </div>
                <div className="text-lg font-bold font-mono text-slate-900 mt-1">
                  {sig.value}
                </div>
                <span className="text-[11px] font-mono text-slate-500 font-medium mt-1">
                  {sig.deviation}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable Mitigation Path */}
        <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 flex items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono text-blue-800 uppercase tracking-wider block font-bold">
              AUTOMATED MITIGATION PROPOSAL
            </span>
            <p className="text-xs text-slate-700 font-medium mt-0.5">{rootCause.suggestedMitigation}</p>
          </div>
        </div>
      </div>

      {/* Fault Tree Matrix */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
          <GitFork className="w-4 h-4 text-blue-600" />
          <span>Diagnostic Failure Tree Classification</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {allPossibleCauses.map((cause, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                cause.active
                  ? 'bg-blue-50/80 border-blue-400 ring-2 ring-blue-400/30'
                  : 'bg-slate-50 border-slate-200 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-bold font-mono ${cause.active ? 'text-blue-800' : 'text-slate-700'}`}>
                    {cause.name}
                  </span>
                  {cause.active ? (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-600 text-white shadow-sm">
                      ACTIVE
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono text-slate-400 font-medium">NOMINAL</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
                  {cause.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
