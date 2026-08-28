import React from 'react';
import { 
  Layers, 
  Cpu, 
  ShieldCheck, 
  Activity, 
  Radio, 
  Database, 
  TrendingUp, 
  SearchCheck, 
  Lightbulb, 
  LayoutDashboard,
  CheckCircle2,
  Lock,
  ArrowDown
} from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  const pipelineStages = [
    {
      step: '01',
      name: 'Sensor Telemetry / Mock ESP32 Gateway',
      icon: Radio,
      category: 'DATA INGESTION',
      color: 'border-blue-200 text-blue-700 bg-white shadow-sm',
      description: 'Ingests multi-signal high-frequency sensor streams (temperatures, differential pressures, volumetric flow rates, mechanical vibration spectra, fan RPMs, power draw). Replaceable with live physical ESP32 MQTT edge gateways without UI modifications.',
      tech: 'JSON / MQTT / Modbus-TCP Emulation',
    },
    {
      step: '02',
      name: 'Data Validation Layer',
      icon: ShieldCheck,
      category: 'INTEGRITY CHECK',
      color: 'border-blue-200 text-blue-700 bg-white shadow-sm',
      description: 'Filters packet noise, checks physical plausibility (e.g. non-negative Kelvin limits), detects stuck sensor readings or disconnected RTDs, and validates telemetry schema before model ingestion.',
      tech: 'Statistical Outlier Rejection & Range Guard',
    },
    {
      step: '03',
      name: 'Heterogeneous Data Fusion',
      icon: Database,
      category: 'DATA HARMONIZATION',
      color: 'border-indigo-200 text-indigo-700 bg-white shadow-sm',
      description: 'Synchronizes disparate sampling rates across air-cooled CRACs, direct-to-chip CDUs, and hybrid RDHx manifolds into a unified thermodynamic spatial graph representation.',
      tech: 'Kalman Filter & Temporal Alignment Buffer',
    },
    {
      step: '04',
      name: 'Physics-Informed Thermal Model (PINN)',
      icon: Activity,
      category: 'PHYSICS LAYER',
      color: 'border-emerald-200 text-emerald-700 bg-white shadow-sm',
      description: 'Executes 1D lumped-parameter thermal conservation: dT/dt = (Q_gen - Q_cool) / C_th. Embeds physical thermal mass inertia, heat exchanger effectiveness (NTU), and hydraulic flow resistance into model dynamics.',
      tech: 'Thermodynamic 1st Law ODE Solver',
    },
    {
      step: '05',
      name: 'AI / Machine Learning Intelligence',
      icon: Cpu,
      category: 'AI ENGINE',
      color: 'border-indigo-200 text-indigo-700 bg-white shadow-sm',
      description: 'Learns non-linear workload patterns, convective fluid turbulence characteristics, and component aging drift to refine boundary condition parameters in real-time.',
      tech: 'Physics-Constrained Neural Residual Estimator',
    },
    {
      step: '06',
      name: 'Thermal Margin Time-to-Limit Engine',
      icon: Layers,
      category: 'CORE PREDICTION',
      color: 'border-blue-300 text-blue-800 bg-blue-50/40 shadow-sm ring-1 ring-blue-300',
      description: 'Calculates the primary metric: "Estimated remaining safe thermal headroom before defined limits are reached" in actionable seconds/minutes rather than just static temperature values.',
      tech: 'Thermal Slew Rate & Mass Flux Derivative',
    },
    {
      step: '07',
      name: 'Multi-Horizon Prediction Engine',
      icon: TrendingUp,
      category: 'FORECASTING',
      color: 'border-blue-200 text-blue-700 bg-white shadow-sm',
      description: 'Projects thermal trajectories across NOW, +5 MIN, +10 MIN, +15 MIN, and +30 MIN horizons under fluctuating IT compute workloads and variable cooling capacity.',
      tech: 'Differential Multi-Step Horizon Projector',
    },
    {
      step: '08',
      name: 'Root Cause Diagnostic Analysis (RCA)',
      icon: SearchCheck,
      category: 'ANOMALY ISOLATION',
      color: 'border-amber-200 text-amber-800 bg-white shadow-sm',
      description: 'Isolates the root mechanism causing thermal margin contractions: hydraulic restriction, compute surge, mechanical pump cavitation/vibration, or heat exchanger fouling.',
      tech: 'Bayesian Fault Tree & Correlation Matrix',
    },
    {
      step: '09',
      name: 'AI Recommendation Engine',
      icon: Lightbulb,
      category: 'OPTIMIZATION',
      color: 'border-blue-200 text-blue-700 bg-white shadow-sm',
      description: 'Synthesizes targeted setpoint corrections (e.g. pump RPM modulation, fan bank speed adjustment, or safe power trimming when ample thermal margin exists).',
      tech: 'Multi-Objective Constrained Solver',
    },
    {
      step: '10',
      name: 'Safety & Constraint Layer (Interlock Gate)',
      icon: Lock,
      category: 'SAFETY ENVELOPE',
      color: 'border-rose-300 text-rose-800 bg-rose-50/40 shadow-sm',
      description: 'Deterministic hard-rule interlock that strictly gates all AI recommendations against ASME B31.3 and ASHRAE TC 9.9 limits. AI NEVER bypasses safety constraints. Displays "ACTION BLOCKED BY SAFETY LAYER" if violated.',
      tech: 'Deterministic Hard-Coded Interlocks',
    },
    {
      step: '11',
      name: 'Operator Dashboard & Controlled Action',
      icon: LayoutDashboard,
      category: 'USER INTERFACE',
      color: 'border-emerald-200 text-emerald-800 bg-white shadow-sm',
      description: 'Delivers real-time high-density visual telemetry, interactive What-If scenario sandbox, condition-based maintenance diagnostics, and verified actuator dispatch.',
      tech: 'React 18 / Tailwind / Canvas Telemetry',
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                THERMALINK SOFTWARE ARCHITECTURE PIPELINE
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Full-Stack Data Flow: Edge Ingestion to Safety-Gated Autonomous Action
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            The software pipeline decouples physical sensor ingestion, physics modeling, AI inference, and deterministic safety interlocking into clean modular layers.
          </p>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-right">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
            Pipeline Architecture
          </span>
          <div className="text-xl font-extrabold font-mono text-emerald-700 mt-0.5">
            11 MODULAR STAGES
          </div>
          <span className="text-[10px] text-slate-500 font-mono font-semibold">100% Deterministic Safety Gated</span>
        </div>
      </div>

      {/* Sequential Pipeline Flow Chart */}
      <div className="space-y-4">
        {pipelineStages.map((stage, idx) => {
          const Icon = stage.icon;
          return (
            <div key={stage.step} className="space-y-2">
              <div className={`glass-panel p-5 rounded-2xl border transition-all ${stage.color} flex flex-wrap items-center justify-between gap-4`}>
                <div className="flex items-start gap-4 max-w-3xl">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex-shrink-0">
                    <Icon className="w-6 h-6 text-blue-700" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                        STAGE {stage.step}
                      </span>
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">
                        {stage.category}
                      </span>
                    </div>
                    <h3 className="text-base font-bold font-mono text-slate-900">
                      {stage.name}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed">
                      {stage.description}
                    </p>
                  </div>
                </div>

                <div className="text-right font-mono text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200 min-w-[220px]">
                  <span className="text-[10px] text-slate-500 uppercase block font-bold">Underlying Tech:</span>
                  <span className="text-blue-700 font-bold">{stage.tech}</span>
                </div>
              </div>

              {idx < pipelineStages.length - 1 && (
                <div className="flex justify-center">
                  <div className="flex items-center gap-2 text-slate-400 font-mono text-xs">
                    <ArrowDown className="w-4 h-4 text-blue-600 animate-bounce" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
