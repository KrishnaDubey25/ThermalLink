import React, { useState } from 'react';
import { 
  Lightbulb, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  Zap, 
  Info, 
  Clock,
  Layers,
  Sparkles
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const RecommendationsView: React.FC = () => {
  const { recommendations, applyRecommendation, activeScenario } = useSimulation();
  const [feedback, setFeedback] = useState<{ id: string; msg: string; success: boolean } | null>(null);

  const handleApply = (id: string) => {
    const res = applyRecommendation(id);
    setFeedback({ id, msg: res.message, success: res.success });
    setTimeout(() => setFeedback(null), 5000);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <Lightbulb className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                AI RECOMMENDATION ENGINE
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Autonomous Setpoint Optimization with Strict Safety Gating
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            AI recommendations are continuously synthesized from live thermodynamic states. Before any action is presented to the operator, it must pass through the deterministic <strong>Safety Validation Interlock Layer</strong>.
          </p>
        </div>

        {/* 4-Step Safety Flow Diagram Pill */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-2 text-[11px] font-mono font-bold">
          <span className="text-blue-700">AI Rec</span>
          <span className="text-slate-400">→</span>
          <span className="text-purple-700">Safety Check</span>
          <span className="text-slate-400">→</span>
          <span className="text-emerald-700">Approval Gate</span>
          <span className="text-slate-400">→</span>
          <span className="text-indigo-700">Testbed Execution</span>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div className={`p-4 rounded-xl border text-xs font-mono flex items-center justify-between shadow-sm animate-fadeIn ${
          feedback.success
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : 'bg-rose-50 border-rose-300 text-rose-900'
        }`}>
          <div className="flex items-center gap-2.5">
            {feedback.success ? <CheckCircle2 className="w-4 h-4 text-emerald-700 font-bold" /> : <ShieldAlert className="w-4 h-4 text-rose-700 font-bold" />}
            <span className="font-bold">{feedback.msg}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-500 hover:text-slate-900">✕</button>
        </div>
      )}

      {/* Recommendations List */}
      <div className="space-y-4">
        {recommendations.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl border border-slate-200 bg-white shadow-sm text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h3 className="text-lg font-bold font-mono text-slate-900">System in Optimal Equilibrium</h3>
            <p className="text-xs text-slate-600 font-medium max-w-md mx-auto">
              All heterogeneous cooling loops are operating within defined optimal margins. No corrective intervention required.
            </p>
          </div>
        ) : (
          recommendations.map((rec) => {
            const isBlocked = rec.safetyStatus === 'BLOCKED';
            return (
              <div
                key={rec.id}
                className={`glass-panel p-6 rounded-2xl border transition-all space-y-4 shadow-sm ${
                  isBlocked
                    ? 'border-rose-300 bg-rose-50/40'
                    : 'border-slate-200 bg-white hover:border-blue-200'
                }`}
              >
                {/* Top Row: Title, Priority, Zone & Safety Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-blue-50 text-blue-800 border border-blue-200">
                      {rec.zoneName}
                    </span>
                    <h3 className="text-base font-bold font-mono text-slate-900">
                      {rec.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                      rec.priority === 'URGENT' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                      rec.priority === 'HIGH' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                      'bg-blue-100 text-blue-800 border border-blue-200'
                    }`}>
                      PRIORITY: {rec.priority}
                    </span>

                    <span className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold uppercase ${
                      isBlocked
                        ? 'bg-rose-600 text-white font-extrabold shadow-sm'
                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}>
                      {isBlocked ? 'ACTION BLOCKED BY SAFETY LAYER' : 'SAFETY: APPROVED'}
                    </span>
                  </div>
                </div>

                {/* Structured Breakdown: What Happened, Why, Action */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                  {/* 1. What Happened */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                      1. WHAT HAPPENED
                    </span>
                    <p className="text-slate-700 font-medium leading-relaxed">
                      {rec.whatHappened}
                    </p>
                  </div>

                  {/* 2. Why */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                      2. WHY
                    </span>
                    <p className="text-slate-700 font-medium leading-relaxed">
                      {rec.why}
                    </p>
                  </div>

                  {/* 3. Recommended Action */}
                  <div className="bg-blue-50/50 p-3.5 rounded-xl border border-blue-200 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-blue-800 uppercase tracking-wider block">
                      3. RECOMMENDED ACTION
                    </span>
                    <p className="text-slate-900 font-bold leading-relaxed">
                      {rec.recommendedAction}
                    </p>
                  </div>
                </div>

                {/* Safety Validation Layer Explanation Callout */}
                <div className={`p-3.5 rounded-xl text-xs font-mono flex items-start gap-3 border ${
                  isBlocked
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}>
                  <ShieldCheck className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">
                      {isBlocked ? 'CRITICAL SAFETY INTERLOCK OVERRIDE' : 'SAFETY COMPLIANCE CONFIRMATION'}
                    </strong>
                    <span className="text-slate-700 font-medium mt-0.5 block leading-relaxed">
                      {rec.safetyValidationDetails}
                    </span>
                  </div>
                </div>

                {/* Execution Controls */}
                <div className="flex items-center justify-between pt-2">
                  <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>Generated: {rec.timestamp}</span>
                    {rec.energyImpactKw !== 0 && (
                      <span className="border-l border-slate-200 pl-2 text-blue-700 font-bold">
                        {rec.energyImpactKw > 0 ? `+${rec.energyImpactKw} kW Energy Saved` : `${rec.energyImpactKw} kW Cooling Boost`}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleApply(rec.id)}
                    disabled={isBlocked}
                    className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-sm ${
                      isBlocked
                        ? 'bg-rose-100 text-rose-500 border border-rose-200 cursor-not-allowed'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    <span>{isBlocked ? 'ACTION BLOCKED BY SAFETY LAYER' : 'Apply Controlled Testbed Action'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
