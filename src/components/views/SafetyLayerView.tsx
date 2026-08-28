import React from 'react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  Activity, 
  Layers, 
  SlidersHorizontal,
  Flame,
  Gauge
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const SafetyLayerView: React.FC = () => {
  const { safetyRules, zones, activeScenario, triggerScenario } = useSimulation();
  const zb = zones['zone-b'];

  const flowSteps = [
    { title: '1. AI Recommendation', desc: 'Synthesizes thermal setpoint optimizations from continuous ML/physics predictions.', status: 'ACTIVE', color: 'text-cyan-400' },
    { title: '2. Safety Interlock Validation', desc: 'Checks proposed delta against hard deterministic physics boundaries (ASME, ASHRAE, ISO).', status: 'ACTIVE', color: 'text-purple-400' },
    { title: '3. Approved / Blocked Gate', desc: 'Hard safety limits always strictly override AI suggestions. Zero bypass allowance.', status: 'ENFORCED', color: 'text-emerald-400' },
    { title: '4. Controlled Testbed Action', desc: 'Ramps fan/pump actuators or triggers bumpless transfers within validated safety envelopes.', status: 'ONLINE', color: 'text-blue-400' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-emerald-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                SAFETY & CONSTRAINT ENVELOPE LAYER
              </h1>
              <span className="text-xs font-mono font-bold text-emerald-700 uppercase tracking-wider">
                Deterministic Hardware & Physics Guardrails
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            The safety module forms an impenetrable boundary around autonomous AI decisions. <strong>Hard safety limits always override recommendations.</strong> If an AI optimization would violate thermal shock, cavitation pressure, or minimum flow thresholds, it is immediately blocked.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-right min-w-[200px]">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Safety Gate State
          </span>
          <div className="text-2xl font-extrabold font-mono text-emerald-700 mt-0.5 flex items-center justify-end gap-2">
            <Lock className="w-5 h-5" />
            <span>ENFORCED</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono font-medium">0 Override Exceptions</span>
        </div>
      </div>

      {/* 4-Stage Execution Pipeline */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-600" />
          <span>Autonomous Execution Control Flow</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {flowSteps.map((step, idx) => (
            <div key={idx} className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold font-mono text-blue-800">
                    {step.title}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                    {step.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 font-medium leading-relaxed">
                  {step.desc}
                </p>
              </div>
              <div className="mt-3 pt-2 border-t border-slate-200 text-[10px] font-mono font-bold text-slate-500">
                STAGE {idx + 1} OF 4
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hard Safety Rules Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
            <Lock className="w-4 h-4 text-blue-600" />
            <span>Active Hard Interlock Rule Table</span>
          </h3>
          <span className="text-xs text-slate-500 font-mono font-medium">
            Standard: ASME B31.3 & ASHRAE TC 9.9
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                <th className="py-2.5 px-3">Rule ID</th>
                <th className="py-2.5 px-3">Monitored Parameter</th>
                <th className="py-2.5 px-3">Hard Safety Limit</th>
                <th className="py-2.5 px-3">Live Telemetry</th>
                <th className="py-2.5 px-3">Interlock State</th>
                <th className="py-2.5 px-3">Standard Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {safetyRules.map((rule) => {
                const isTripped = activeScenario === 'safety_blocked' && (rule.id === 'RULE-FLOW-MIN' || rule.id === 'RULE-DIE-MAX');
                return (
                  <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-3 font-bold text-blue-700">{rule.id}</td>
                    <td className="py-3 px-3 text-slate-900 font-sans font-medium">{rule.name}</td>
                    <td className="py-3 px-3 font-bold text-amber-700">{rule.hardLimit}</td>
                    <td className="py-3 px-3 text-slate-800 font-bold">
                      {rule.id === 'RULE-FLOW-MIN' ? `${zb.current.flowRate} L/min` :
                       rule.id === 'RULE-DIE-MAX' ? `${zb.current.temperature.toFixed(1)} °C` :
                       rule.id === 'RULE-PRESS-MAX' ? `${zb.current.pressure} kPa` :
                       rule.id === 'RULE-VIB-MAX' ? `${zb.current.vibration} mm/s` :
                       rule.currentValue}
                    </td>
                    <td className="py-3 px-3">
                      {isTripped ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          TRIPPED & BLOCKED
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          ENFORCED (SAFE)
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-600 text-[11px] font-sans font-medium">{rule.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Safety Test Section */}
      <div className="glass-panel p-6 rounded-2xl border border-rose-200 bg-rose-50/40 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600" />
              <span>Demonstration: Safety Interlock Override Verification</span>
            </h3>
            <p className="text-xs text-slate-600 font-medium mt-1">
              Trigger a simulated hazardous recommendation to verify that the safety layer blocks execution and preserves equipment safety.
            </p>
          </div>

          <button
            onClick={() => triggerScenario('safety_blocked')}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-mono font-bold text-xs transition-colors shadow-sm"
          >
            Simulate Hazardous Setpoint Trigger
          </button>
        </div>
      </div>
    </div>
  );
};
