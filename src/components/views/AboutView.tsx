import React from 'react';
import { 
  Flame, 
  ShieldCheck, 
  Zap, 
  Cpu, 
  Radio, 
  Layers, 
  CheckCircle2, 
  Info,
  ExternalLink,
  Target,
  Sparkles
} from 'lucide-react';

export const AboutView: React.FC = () => {
  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Product Hero */}
      <div className="glass-panel p-8 rounded-2xl border border-blue-200 bg-white shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-600 text-white shadow-md">
            <Flame className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold font-mono text-slate-900 tracking-tight">
              THERMALINK
            </h1>
            <p className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
              Intelligent Thermal Risk Prediction and Energy Optimization Across Heterogeneous Data Centre Cooling Systems
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-700 max-w-4xl leading-relaxed font-medium">
          THERMALINK delivers an autonomous thermal risk management intelligence layer designed specifically for modern AI data centres operating heterogeneous cooling architectures (Air CRAC, Direct Liquid-to-Chip, and Hybrid Rear-Door Heat Exchangers). Rather than static threshold alarms, THERMALINK models thermodynamic thermal mass inertia to calculate actionable <strong>Time-to-Limit Thermal Margins</strong> and safely trims over-cooling.
        </p>

        {/* Mandatory Disclaimer Box */}
        <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-1">
          <div className="flex items-center gap-2 text-blue-800 font-mono font-bold">
            <Info className="w-4 h-4" />
            <span>DEMO MODE — SIMULATED SENSOR DATA</span>
          </div>
          <p className="text-slate-700 font-mono text-[11px] leading-relaxed font-medium">
            “Physical hardware sensors are not currently connected to this prototype. All displayed sensor values are simulated data for demonstrating the THERMALINK software intelligence workflow.”
          </p>
        </div>
      </div>

      {/* Key Architectural Innovations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 w-fit">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase">
            1. Thermal Margin Time-to-Limit
          </h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            Shifts monitoring from reactive temperature alarms to proactive time headroom (e.g. 12m 42s remaining safe thermal headroom), providing operators actionable intervention windows.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 w-fit">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase">
            2. Safety Constraint Layer
          </h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            A deterministic interlock gate that strictly overrides AI recommendations if proposed setpoints violate hard physical limits. The AI can never bypass safety constraints.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-3">
          <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 w-fit">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase">
            3. Dynamic Energy Trimming
          </h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            Identifies over-cooling conditions and safely trims chiller/pump/fan speeds when abundant thermal margin exists, continuously optimizing PUE.
          </p>
        </div>
      </div>

      {/* Hardware & ESP32 Integration Roadmap */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-4">
        <h3 className="text-sm font-bold font-mono text-slate-900 uppercase flex items-center gap-2">
          <Radio className="w-4 h-4 text-blue-700" />
          <span>Physical Edge Hardware Integration Roadmap</span>
        </h3>
        <p className="text-xs text-slate-600 font-medium leading-relaxed">
          The software prototype is architected with a decoupled telemetry ingestion interface. When transitioning from simulated data to physical testbed deployments:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
            <span className="text-blue-800 font-bold block">Phase 1: Edge Gateway Deployment</span>
            <p className="text-slate-600 font-sans font-medium">
              Deploy ESP32 microcontrollers with RS485 Modbus RTU transceivers interfacing PT1000 RTDs, vortex flow meters, and piezoelectric accelerometers.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
            <span className="text-purple-800 font-bold block">Phase 2: MQTT Broker Integration</span>
            <p className="text-slate-600 font-sans font-medium">
              Stream edge telemetry to an on-premise MQTT broker (EMQX / Mosquitto). The frontend connects directly via standard WebSockets.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1.5">
            <span className="text-emerald-800 font-bold block">Phase 3: Hardware-in-the-Loop Validation</span>
            <p className="text-slate-600 font-sans font-medium">
              Validate closed-loop 4-20mA VFD pump and fan modulation through the verified Safety Constraint Layer on physical testbed racks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
