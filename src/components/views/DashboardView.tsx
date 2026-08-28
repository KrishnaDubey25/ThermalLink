import React from 'react';
import { 
  Activity, 
  Clock, 
  Lightbulb, 
  SearchCheck, 
  ShieldCheck, 
  AlertTriangle, 
  Zap, 
  ArrowRight, 
  TrendingDown, 
  Layers, 
  CheckCircle2, 
  SlidersHorizontal, 
  ChevronRight,
  Cpu,
  ArrowDownCircle,
  ArrowUpCircle,
  PieChart as PieIcon,
  BarChart3,
  Flame,
  Droplets,
  Wind,
  Info,
  Radio
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { useSimulation } from '../../context/SimulationContext';
import { ThermalGauge } from '../common/ThermalGauge';
import { ZoneCard } from '../common/ZoneCard';
import { LiveSensorGrid } from '../common/LiveSensorGrid';
import { ViewType } from '../common/Sidebar';

interface DashboardViewProps {
  onNavigate: (view: ViewType) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { 
    zones, 
    selectedZoneId, 
    setSelectedZoneId, 
    serverFleet,
    overallThermalMarginFormatted,
    overallThermalMarginSec,
    overallRiskLevel,
    rootCause,
    recommendations,
    totalDataCenterPowerKw,
    averagePue,
    applyRecommendation
  } = useSimulation();

  const selectedZone = zones[selectedZoneId] || zones['zone-b'];
  const activeRec = recommendations[0];

  const throttleCount = serverFleet.filter((s) => s.actionRequirement.type === 'THROTTLE_REQUIRED').length;
  const boostCount = serverFleet.filter((s) => s.actionRequirement.type === 'BOOST_AVAILABLE').length;
  const nominalCount = serverFleet.length - throttleCount - boostCount;

  // 1. Cooling Load Distribution Data for Pie Chart
  const coolingLoadData = [
    { name: 'Zone A (Air CRAH)', value: Number(zones['zone-a'].current.coolingEnergyKw) || 2.4, color: '#10b981' },
    { name: 'Zone B (Liquid CDU)', value: Number(zones['zone-b'].current.coolingEnergyKw) || 4.8, color: '#0284c7' },
    { name: 'Zone C (Hybrid RDHx)', value: Number(zones['zone-c'].current.coolingEnergyKw) || 3.2, color: '#6366f1' },
  ];
  const totalCoolingKw = coolingLoadData.reduce((acc, curr) => acc + curr.value, 0);

  // 2. Fleet Workload Distribution for Donut Chart
  const fleetActionData = [
    { name: 'Throttle Required', count: throttleCount, color: '#e11d48' },
    { name: 'Boost Available', count: boostCount, color: '#10b981' },
    { name: 'Nominal (Balanced)', count: nominalCount, color: '#0284c7' },
  ];

  // 3. Multi-Zone Temperature vs Limits Bar Chart Data
  const zoneTempBarData = [
    {
      name: 'Zone A (Air)',
      Current: Number(zones['zone-a'].current.temperature.toFixed(1)),
      Warning: zones['zone-a'].config.warningTemp,
      Critical: zones['zone-a'].config.criticalTemp,
    },
    {
      name: 'Zone B (Liquid)',
      Current: Number(zones['zone-b'].current.temperature.toFixed(1)),
      Warning: zones['zone-b'].config.warningTemp,
      Critical: zones['zone-b'].config.criticalTemp,
    },
    {
      name: 'Zone C (Hybrid)',
      Current: Number(zones['zone-c'].current.temperature.toFixed(1)),
      Warning: zones['zone-c'].config.warningTemp,
      Critical: zones['zone-c'].config.criticalTemp,
    },
  ];

  // 4. Power Allocation (IT vs Cooling vs Aux)
  const itPower = Math.round(totalDataCenterPowerKw * 0.76);
  const coolingPower = Math.round(totalDataCenterPowerKw * 0.19);
  const auxPower = Math.max(1, totalDataCenterPowerKw - itPower - coolingPower);
  const powerSplitData = [
    { name: 'IT Servers', value: itPower, color: '#2563eb' },
    { name: 'Active Cooling', value: coolingPower, color: '#0284c7' },
    { name: 'Facility / Loss', value: auxPower, color: '#94a3b8' },
  ];

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Top Banner KPI Row in Clean Light Theme */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: System Thermal Headroom */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
              Min Thermal Headroom
            </span>
            <div className="text-2xl font-extrabold font-mono text-cyan-700 mt-1 flex items-baseline gap-1.5">
              <span>{overallThermalMarginFormatted}</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Safe time-to-limit buffer</span>
          </div>
          <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-700">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 2: Data Center Total Power */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
              Total DC Load Power
            </span>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1">
              {totalDataCenterPowerKw} <span className="text-sm font-semibold text-slate-400">kW</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Cooling + Compute Load</span>
          </div>
          <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-700">
            <Zap className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 3: Real-Time PUE */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
              Power Usage Effectiveness
            </span>
            <div className="text-2xl font-extrabold font-mono text-emerald-700 mt-1">
              {averagePue.toFixed(3)}
            </div>
            <span className="text-[10px] text-emerald-700 font-mono font-semibold">Target: &lt; 1.200</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Metric 4: Safety Interlock Gate */}
        <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
              Safety Gate Layer
            </span>
            <div className="text-xl font-bold font-mono text-slate-800 mt-1 flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span>ENFORCED (6/6)</span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Hard limits active</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 text-purple-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Per-Zone Server & Chip Load Balance Quick Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold font-mono text-slate-900">
                Server Chassis & Chip Silicon Load Balancer
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                12 Nodes • 36+ Accelerators
              </span>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono mt-1">
              <span className="flex items-center gap-1 text-rose-700 font-semibold">
                <ArrowDownCircle className="w-3.5 h-3.5" />
                <strong>{throttleCount}</strong> Throttle Required
              </span>
              <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                <ArrowUpCircle className="w-3.5 h-3.5" />
                <strong>{boostCount}</strong> Boost Available
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('servers-fleet')}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-bold transition-all ml-auto shadow-sm"
        >
          <span>Open Fleet Matrix</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* VISUAL ANALYTICS & PIE CHARTS ROW */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pie Chart 1: Cooling Energy Share by Zone */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                <PieIcon className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold font-mono text-slate-800 uppercase tracking-wider">
                Cooling Load Share
              </h4>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">
              {totalCoolingKw.toFixed(1)} kW Total
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={coolingLoadData}
                  cx="50%"
                  cy="50%"
                  innerRadius={46}
                  outerRadius={72}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {coolingLoadData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: any) => [`${val} kW`, 'Heat Extraction']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center font-mono">
            {coolingLoadData.map((d, i) => (
              <div key={i} className="text-[10px]">
                <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ backgroundColor: d.color }} />
                <span className="text-slate-500 block truncate">{d.name.split(' ')[1]}</span>
                <strong className="text-slate-800">{d.value.toFixed(1)} kW</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Chart 2: Fleet Workload Action Allocation */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200">
                <Cpu className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold font-mono text-slate-800 uppercase tracking-wider">
                Fleet Balance State
              </h4>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">
              12 Server Nodes
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fleetActionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={46}
                  outerRadius={72}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {fleetActionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: any) => [`${val} Nodes`, 'Node Count']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center font-mono">
            <div className="text-[10px]">
              <span className="inline-block w-2 h-2 rounded-full mr-1 bg-rose-500" />
              <span className="text-slate-500 block">Throttle</span>
              <strong className="text-rose-700">{throttleCount} nodes</strong>
            </div>
            <div className="text-[10px]">
              <span className="inline-block w-2 h-2 rounded-full mr-1 bg-emerald-500" />
              <span className="text-slate-500 block">Boost</span>
              <strong className="text-emerald-700">{boostCount} nodes</strong>
            </div>
            <div className="text-[10px]">
              <span className="inline-block w-2 h-2 rounded-full mr-1 bg-cyan-600" />
              <span className="text-slate-500 block">Nominal</span>
              <strong className="text-cyan-800">{nominalCount} nodes</strong>
            </div>
          </div>
        </div>

        {/* Bar Chart 3: Live Temperature vs Safety Limits */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-bold font-mono text-slate-800 uppercase tracking-wider">
                Zone Temps vs Limits
              </h4>
            </div>
            <span className="text-[10px] font-mono font-bold text-slate-500">
              °C Comparison
            </span>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneTempBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[0, 60]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' }}
                />
                <Bar dataKey="Current" fill="#0284c7" radius={[4, 4, 0, 0]} name="Current Temp" />
                <Bar dataKey="Warning" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Warn Limit" />
                <Bar dataKey="Critical" fill="#e11d48" radius={[4, 4, 0, 0]} name="Crit Limit" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10px] font-mono text-slate-500">
            <span>Zone A: {zones['zone-a'].current.temperature.toFixed(1)}°C</span>
            <span>Zone B: {zones['zone-b'].current.temperature.toFixed(1)}°C</span>
            <span>Zone C: {zones['zone-c'].current.temperature.toFixed(1)}°C</span>
          </div>
        </div>
      </div>

      {/* Main Row: Overall Health Gauge + 3 Heterogeneous Zones */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Overall Health Gauge (4 cols) */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <ThermalGauge />
        </div>

        {/* Right Column: 3 Heterogeneous Cooling Zones (8 cols) */}
        <div className="lg:col-span-8 flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold font-mono text-slate-900 tracking-wider uppercase">
                Heterogeneous Cooling Subsystems
              </h3>
              <span className="text-xs text-slate-500 hidden sm:inline">
                (Air CRAH, Direct Liquid CDU, Hybrid RDHx)
              </span>
            </div>
            <button
              onClick={() => onNavigate('live-monitor')}
              className="text-xs text-cyan-700 hover:text-cyan-800 font-mono font-bold flex items-center gap-1"
            >
              <span>Full Telemetry</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
            <ZoneCard
              zone={zones['zone-a']}
              isSelected={selectedZoneId === 'zone-a'}
              onSelect={() => {
                setSelectedZoneId('zone-a');
                onNavigate('live-monitor');
              }}
            />
            <ZoneCard
              zone={zones['zone-b']}
              isSelected={selectedZoneId === 'zone-b'}
              onSelect={() => {
                setSelectedZoneId('zone-b');
                onNavigate('live-monitor');
              }}
            />
            <ZoneCard
              zone={zones['zone-c']}
              isSelected={selectedZoneId === 'zone-c'}
              onSelect={() => {
                setSelectedZoneId('zone-c');
                onNavigate('live-monitor');
              }}
            />
          </div>
        </div>
      </div>

      {/* Diagnostic Row: Root Cause & AI Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 1. Root Cause Diagnostic */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
                  <SearchCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-slate-900 tracking-wider uppercase">
                    Root Cause Diagnostic
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">Physics Anomaly Detection</span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200">
                {rootCause.confidencePct}% CONFIDENCE
              </span>
            </div>

            <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 my-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-slate-900">
                  {rootCause.mostLikelyCause}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                  {rootCause.identified ? 'ANOMALY DETECTED' : 'NOMINAL EQUILIBRIUM'}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                {rootCause.explanation}
              </p>
            </div>

            {/* Affected Signals */}
            <div className="grid grid-cols-3 gap-2 mt-3">
              {rootCause.affectedSignals.map((sig, i) => (
                <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                  <span className="text-[10px] text-slate-500 font-medium truncate block">{sig.name}</span>
                  <span className="font-mono font-bold text-slate-900">{sig.value}</span>
                  <span className={`text-[10px] font-mono font-bold block mt-0.5 ${
                    sig.severity === 'critical' ? 'text-rose-600' : sig.severity === 'warning' ? 'text-amber-600' : 'text-emerald-600'
                  }`}>
                    {sig.deviation}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500 font-medium">Autonomous diagnostic model active</span>
            <button
              onClick={() => onNavigate('root-cause')}
              className="text-xs text-cyan-700 hover:text-cyan-800 font-mono font-bold flex items-center gap-1"
            >
              <span>View Fault Tree</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2. AI Recommendation & Safety Gate */}
        <div className="glass-panel p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200">
                  <Lightbulb className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold font-mono text-slate-900 tracking-wider uppercase">
                    AI Recommendation & Safety Gate
                  </h4>
                  <span className="text-[11px] text-slate-500 font-medium">Constrained Setpoint Optimization</span>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${
                activeRec?.safetyStatus === 'APPROVED' 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                  : 'bg-rose-50 text-rose-800 border-rose-200 animate-pulse'
              }`}>
                SAFETY: {activeRec?.safetyStatus || 'APPROVED'}
              </span>
            </div>

            {activeRec ? (
              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200 my-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold font-mono text-slate-900">
                    {activeRec.title}
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                    PRIORITY: {activeRec.priority}
                  </span>
                </div>

                <div className="text-xs text-slate-700">
                  <strong className="text-slate-500 font-mono text-[11px]">ACTION: </strong>
                  {activeRec.recommendedAction}
                </div>

                <div className="text-[11px] text-emerald-800 font-mono bg-emerald-50/80 p-2 rounded-lg border border-emerald-200">
                  <strong>Validation: </strong>
                  {activeRec.safetyValidationDetails}
                </div>
              </div>
            ) : (
              <div className="p-4 text-center text-xs text-slate-500 font-mono">
                System nominal. All zones operating within optimal thermal envelope.
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            {activeRec && (
              <button
                onClick={() => onNavigate('recommendations')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-colors shadow-sm ${
                  activeRec.safetyStatus === 'APPROVED'
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                {activeRec.safetyStatus === 'APPROVED' ? 'Inspect & Apply Setpoint' : 'Inspect Safety Block'}
              </button>
            )}
            <button
              onClick={() => onNavigate('recommendations')}
              className="text-xs text-cyan-700 hover:text-cyan-800 font-mono font-bold flex items-center gap-1 ml-auto"
            >
              <span>All Recommendations</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Live Telemetry Sensor Panel for Selected Zone */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold font-mono text-slate-900 tracking-wider uppercase">
              Live Sensor Telemetry Matrix
            </h3>
            <span className="text-xs text-cyan-700 font-mono font-bold">
              [{selectedZone.config.name}]
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Switch Zone:</span>
            {(['zone-a', 'zone-b', 'zone-c'] as const).map((zid) => (
              <button
                key={zid}
                onClick={() => setSelectedZoneId(zid)}
                className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all ${
                  selectedZoneId === zid
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {zid === 'zone-a' ? 'Zone A (Air)' : zid === 'zone-b' ? 'Zone B (Liquid)' : 'Zone C (Hybrid)'}
              </button>
            ))}
          </div>
        </div>

        <LiveSensorGrid zone={selectedZone} />
      </div>
    </div>
  );
};
