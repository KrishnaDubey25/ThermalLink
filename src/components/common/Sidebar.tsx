import React from 'react';
import { 
  LayoutDashboard, 
  Activity, 
  Cpu,
  Timer, 
  Brain, 
  SlidersHorizontal, 
  Wrench, 
  Bell, 
  Layers,
  Settings as SettingsIcon, 
  Info,
  ChevronRight,
  Flame,
  ShieldCheck,
  Zap,
  TrendingUp,
  FileText
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export type ViewType = 
  | 'dashboard'
  | 'live-monitor'
  | 'servers-fleet'
  | 'thermal-margin'
  | 'prediction'
  | 'root-cause'
  | 'recommendations'
  | 'safety-layer'
  | 'what-if'
  | 'energy-optimization'
  | 'maintenance'
  | 'alerts'
  | 'reports'
  | 'architecture'
  | 'settings'
  | 'about';

export interface SidebarProps {
  activeView?: ViewType;
  onViewChange?: (view: ViewType) => void;
  currentView?: ViewType;
  onSelectView?: (view: ViewType) => void;
}

export const Sidebar: React.FC<SidebarProps> = (props) => {
  const active = props.activeView || props.currentView || 'dashboard';
  const handleSelect = (view: ViewType) => {
    if (props.onViewChange) props.onViewChange(view);
    if (props.onSelectView) props.onSelectView(view);
  };

  const { activeAlertsCount } = useSimulation();

  const mainNav: { id: ViewType; label: string; icon: React.ElementType; badge?: string | number; badgeColor?: string; sublabel?: string }[] = [
    { id: 'dashboard', label: 'Overview', sublabel: 'Data center pulse', icon: LayoutDashboard },
    { id: 'live-monitor', label: 'Live Systems', sublabel: 'Air, Liquid & Hybrid', icon: Activity },
    { id: 'servers-fleet', label: 'Servers & Chips', sublabel: 'Load Rebalancer', icon: Cpu, badge: 'FLEET', badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    { id: 'thermal-margin', label: 'Thermal Headroom', sublabel: 'Time-to-limit margin', icon: Timer, badge: 'CORE', badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200' },
    { id: 'prediction', label: 'Forecast Slew', sublabel: '30-min trajectory', icon: TrendingUp },
    { id: 'root-cause', label: 'AI Root Cause', sublabel: 'Bayesian diagnostics', icon: Brain, badge: 'AI', badgeColor: 'bg-blue-50 text-blue-700 border-blue-200' },
    { id: 'recommendations', label: 'Recommendations', sublabel: 'Safety gated actions', icon: ShieldCheck },
    { id: 'what-if', label: 'What-If Sandbox', sublabel: 'Parameter simulation', icon: SlidersHorizontal },
    { id: 'energy-optimization', label: 'Energy Advisor', sublabel: 'PUE & power trimming', icon: Zap },
    { id: 'maintenance', label: 'Asset Health', sublabel: 'Vibration & degradation', icon: Wrench },
    { id: 'alerts', label: 'Incidents & Alerts', sublabel: 'Active alarms', icon: Bell, badge: activeAlertsCount > 0 ? activeAlertsCount : undefined, badgeColor: 'bg-rose-50 text-rose-700 border-rose-200' },
    { id: 'reports', label: 'Reports & Export', sublabel: 'Telemetry CSV audit', icon: FileText },
  ];

  const secondaryNav: { id: ViewType; label: string; icon: React.ElementType }[] = [
    { id: 'architecture', label: 'System Architecture', icon: Layers },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
    { id: 'about', label: 'About', icon: Info },
  ];

  return (
    <aside className="w-64 flex-shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between h-[calc(100vh-5.5rem)] overflow-y-auto">
      <div className="p-3 space-y-1">
        <div className="px-3 pt-2 pb-1.5 text-[11px] font-bold tracking-wider text-slate-400 uppercase font-mono">
          Main Navigation
        </div>
        
        {mainNav.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all duration-150 group ${
                isActive
                  ? 'bg-cyan-50 text-cyan-900 border border-cyan-200 shadow-sm font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`p-1.5 rounded-lg transition-colors ${
                  isActive ? 'bg-cyan-600 text-white shadow-sm' : 'bg-slate-100 text-slate-500 group-hover:text-slate-800'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className={`text-xs font-semibold tracking-tight ${isActive ? 'text-cyan-950 font-bold' : 'text-slate-700 group-hover:text-slate-950'}`}>
                    {item.label}
                  </div>
                  {item.sublabel && (
                    <div className="text-[10px] text-slate-400 truncate">
                      {item.sublabel}
                    </div>
                  )}
                </div>
              </div>

              {item.badge ? (
                <span className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border flex-shrink-0 ${item.badgeColor || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                  {item.badge}
                </span>
              ) : (
                <ChevronRight className={`w-3.5 h-3.5 text-slate-400 transition-opacity ${isActive ? 'opacity-100 text-cyan-600' : 'opacity-0 group-hover:opacity-100'}`} />
              )}
            </button>
          );
        })}

        <div className="pt-3 pb-1 px-3">
          <div className="h-px bg-slate-100 w-full" />
        </div>

        <div className="px-3 pt-1 pb-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase font-mono">
          System Info
        </div>

        {secondaryNav.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-slate-100 text-slate-900 border border-slate-200 font-semibold'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-slate-400" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Clean Status Pill at Bottom */}
      <div className="p-3 m-3 rounded-xl bg-slate-50 border border-slate-200">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Physics Engine Active</span>
        </div>
        <div className="text-[10px] text-slate-500 mt-1 leading-normal">
          Air CRAH, CDU Liquid & RDHx loops synchronized.
        </div>
      </div>
    </aside>
  );
};

