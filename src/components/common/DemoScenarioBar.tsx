import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Droplet, 
  Zap, 
  Radio, 
  Wind, 
  DollarSign, 
  ShieldAlert,
  RotateCcw, 
  Sparkles, 
  ChevronDown, 
  ChevronUp 
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { DemoScenarioId } from '../../types';

export const DemoScenarioBar: React.FC = () => {
  const { activeScenario, triggerScenario, resetSimulation } = useSimulation();
  const [isExpanded, setIsExpanded] = useState(true);

  const scenarios: { id: DemoScenarioId; label: string; icon: React.ElementType; color: string; desc: string }[] = [
    { 
      id: 'normal', 
      label: 'Nominal Baseline', 
      icon: CheckCircle2, 
      color: 'hover:border-emerald-300 hover:bg-emerald-50 text-emerald-800',
      desc: 'Balanced load & cooling with ample thermal margin (>12m)'
    },
    { 
      id: 'low_flow', 
      label: 'Low Flow Restricted', 
      icon: Droplet, 
      color: 'hover:border-rose-300 hover:bg-rose-50 text-rose-800',
      desc: 'Liquid flow drops 42 -> 18 L/min; margin plummets & triggers RCA'
    },
    { 
      id: 'high_workload', 
      label: 'GPU Workload Spike', 
      icon: Zap, 
      color: 'hover:border-amber-300 hover:bg-amber-50 text-amber-800',
      desc: 'Compute surge to 96% load; rapid Joule heating'
    },
    { 
      id: 'pump_vibration', 
      label: 'Pump Vibration', 
      icon: Radio, 
      color: 'hover:border-purple-300 hover:bg-purple-50 text-purple-800',
      desc: 'Cavitation vibration exceeds 3.8 mm/s ISO limit'
    },
    { 
      id: 'fan_degradation', 
      label: 'Fan Degradation', 
      icon: Wind, 
      color: 'hover:border-orange-300 hover:bg-orange-50 text-orange-800',
      desc: 'Zone A CRAH fan airflow loss & hot-aisle recirc'
    },
    { 
      id: 'overcooling_waste', 
      label: 'Overcooling Waste', 
      icon: DollarSign, 
      color: 'hover:border-cyan-300 hover:bg-cyan-50 text-cyan-800',
      desc: 'High cooling power at low IT load (Energy optimization test)'
    },
    { 
      id: 'safety_blocked', 
      label: 'Safety Violation Block', 
      icon: ShieldAlert, 
      color: 'hover:border-rose-300 hover:bg-rose-50 text-rose-800',
      desc: 'Proposed action triggers ACTION BLOCKED BY SAFETY LAYER'
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm transition-all overflow-hidden">
      <div className="px-5 py-2.5 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 font-mono font-bold text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>DEMO SCENARIOS</span>
          </div>
          <span className="text-slate-500 hidden sm:inline text-[11px] font-medium">
            {isExpanded ? 'Select a thermal event to stress test the predictive models:' : `Active: ${scenarios.find(s => s.id === activeScenario)?.label || 'Nominal'}`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-mono font-medium transition-colors"
          >
            <span>{isExpanded ? 'Collapse' : 'Expand Scenarios'}</span>
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={resetSimulation}
            className="flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 hover:text-slate-900 transition-colors text-[11px] font-mono font-semibold"
            title="Reset back to nominal baseline"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="px-5 pb-3.5 pt-1.5 border-t border-slate-100 flex flex-wrap items-center gap-2">
          {scenarios.map((sc) => {
            const Icon = sc.icon;
            const isActive = activeScenario === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => triggerScenario(sc.id)}
                title={sc.desc}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-[11px] transition-all border ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 font-bold shadow-sm ring-2 ring-cyan-400'
                    : `bg-slate-50 border-slate-200 text-slate-700 ${sc.color}`
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-cyan-300' : ''}`} />
                <span>{sc.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

