import React, { useState, useMemo } from 'react';
import { 
  Cpu, 
  Server, 
  Droplets, 
  Wind, 
  Layers, 
  Flame, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  Sliders, 
  Activity, 
  Zap, 
  Gauge, 
  ShieldAlert, 
  Sparkles, 
  CheckCircle2, 
  RefreshCw, 
  ChevronRight, 
  X, 
  Search,
  Filter,
  ThermometerSnowflake,
  Radio,
  PieChart as PieIcon
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';
import { useSimulation } from '../../context/SimulationContext';
import { ZoneId, ServerNodeTelemetry, ChipTelemetry, ActionRequirementType } from '../../types';

export const ServerChipFleetView: React.FC = () => {
  const { 
    zones, 
    serverFleet, 
    selectedZoneId, 
    setSelectedZoneId,
    adjustServerWorkload,
    adjustServerCooling,
    autoBalanceFleet
  } = useSimulation();

  const [activeZoneFilter, setActiveZoneFilter] = useState<'all' | ZoneId>('all');
  const [activeRequirementFilter, setActiveRequirementFilter] = useState<'all' | 'THROTTLE_REQUIRED' | 'BOOST_AVAILABLE' | 'HOTSPOT' | 'OPTIMAL'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspectingServerId, setInspectingServerId] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Filtered servers
  const filteredServers = useMemo(() => {
    return serverFleet.filter((srv) => {
      if (activeZoneFilter !== 'all' && srv.zoneId !== activeZoneFilter) return false;
      
      if (activeRequirementFilter === 'THROTTLE_REQUIRED' && srv.actionRequirement.type !== 'THROTTLE_REQUIRED') return false;
      if (activeRequirementFilter === 'BOOST_AVAILABLE' && srv.actionRequirement.type !== 'BOOST_AVAILABLE') return false;
      if (activeRequirementFilter === 'HOTSPOT' && srv.status !== 'WARN_HOTSPOT' && srv.status !== 'CRITICAL_LIMIT') return false;
      if (activeRequirementFilter === 'OPTIMAL' && srv.status !== 'OPTIMAL') return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = srv.name.toLowerCase().includes(q) || srv.id.toLowerCase().includes(q) || srv.rackId.toLowerCase().includes(q);
        const matchesChip = srv.chips.some((c) => c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
        if (!matchesName && !matchesChip) return false;
      }

      return true;
    });
  }, [serverFleet, activeZoneFilter, activeRequirementFilter, searchQuery]);

  // Inspecting Server Object
  const inspectingServer = useMemo(() => {
    if (!inspectingServerId) return null;
    return serverFleet.find((s) => s.id === inspectingServerId) || null;
  }, [serverFleet, inspectingServerId]);

  // Fleet Statistics
  const stats = useMemo(() => {
    const total = serverFleet.length;
    const needThrottle = serverFleet.filter((s) => s.actionRequirement.type === 'THROTTLE_REQUIRED').length;
    const canBoost = serverFleet.filter((s) => s.actionRequirement.type === 'BOOST_AVAILABLE').length;
    const optimal = serverFleet.filter((s) => s.actionRequirement.type === 'OPTIMAL').length;
    const totalChips = serverFleet.reduce((acc, s) => acc + s.chips.length, 0);
    const hotChips = serverFleet.reduce((acc, s) => acc + s.chips.filter((c) => c.status === 'HOTSPOT' || c.status === 'CRITICAL').length, 0);

    return { total, needThrottle, canBoost, optimal, totalChips, hotChips };
  }, [serverFleet]);

  // Fleet Pie Chart Data
  const fleetPieData = [
    { name: 'Throttle Required', value: stats.needThrottle, color: '#e11d48' },
    { name: 'Boost Available', value: stats.canBoost, color: '#10b981' },
    { name: 'Optimal (Balanced)', value: stats.optimal, color: '#0284c7' },
  ];

  const handleAutoBalance = () => {
    const res = autoBalanceFleet(activeZoneFilter === 'all' ? undefined : activeZoneFilter);
    setActionNotice(res.message);
    setTimeout(() => setActionNotice(null), 5000);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold font-mono text-slate-900">
                Server & Chip Telemetry & Load Balancer
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">
                REAL-TIME DIE MONITOR
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              Granular per-zone server node & chip junction temperature tracking with automated throttle and boost directives
            </p>
          </div>
        </div>

        {/* Global Auto-Balance Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleAutoBalance}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-bold shadow-md transition-all group active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-cyan-400 group-hover:rotate-12 transition-transform" />
            <span>Auto-Balance Workload (Dynamic Load Rebalancer)</span>
          </button>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionNotice && (
        <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-300 text-cyan-900 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-cyan-700 flex-shrink-0" />
            <span className="text-xs font-mono font-bold">{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Metric Cards + Live Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Metric Cards Grid (8 cols) */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Total Servers</span>
            <div className="text-2xl font-extrabold font-mono text-slate-900 mt-1 flex items-baseline gap-1.5">
              {stats.total}
              <span className="text-xs font-normal text-slate-400">Blades</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Monitored Chips</span>
            <div className="text-2xl font-extrabold font-mono text-cyan-700 mt-1 flex items-baseline gap-1.5">
              {stats.totalChips}
              <span className="text-xs font-normal text-slate-400">Dies</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-rose-200 bg-rose-50/50 shadow-sm">
            <span className="text-[10px] font-mono font-bold text-rose-700 uppercase tracking-wider block flex items-center gap-1">
              <ArrowDownCircle className="w-3.5 h-3.5 text-rose-600" />
              Throttle Required
            </span>
            <div className="text-2xl font-extrabold font-mono text-rose-700 mt-1 flex items-baseline gap-1.5">
              {stats.needThrottle}
              <span className="text-xs font-medium text-rose-600">Throttle</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 shadow-sm">
            <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase tracking-wider block flex items-center gap-1">
              <ArrowUpCircle className="w-3.5 h-3.5 text-emerald-600" />
              Boost Available
            </span>
            <div className="text-2xl font-extrabold font-mono text-emerald-700 mt-1 flex items-baseline gap-1.5">
              {stats.canBoost}
              <span className="text-xs font-medium text-emerald-600">Boost</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-amber-200 bg-amber-50/50 shadow-sm">
            <span className="text-[10px] font-mono font-bold text-amber-800 uppercase tracking-wider block flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              Hotspot Dies
            </span>
            <div className="text-2xl font-extrabold font-mono text-amber-700 mt-1 flex items-baseline gap-1.5">
              {stats.hotChips}
              <span className="text-xs font-medium text-amber-600">Flagged</span>
            </div>
          </div>

          <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Optimal Nodes</span>
            <div className="text-2xl font-extrabold font-mono text-cyan-700 mt-1 flex items-baseline gap-1.5">
              {stats.optimal}
              <span className="text-xs font-normal text-slate-400">Nominal</span>
            </div>
          </div>
        </div>

        {/* Fleet Donut Chart Card (4 cols) */}
        <div className="lg:col-span-4 glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold font-mono text-slate-800 uppercase flex items-center gap-1.5">
              <PieIcon className="w-3.5 h-3.5 text-cyan-700" />
              Workload Split
            </span>
            <span className="text-[10px] font-mono font-bold text-slate-400">12 Nodes</span>
          </div>

          <div className="h-28 w-full my-1">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fleetPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={48}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {fleetPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val: any) => [`${val} Nodes`, 'Count']}
                  contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-around text-center text-[10px] font-mono pt-1 border-t border-slate-100">
            <span className="text-rose-700 font-bold">Throttle: {stats.needThrottle}</span>
            <span className="text-emerald-700 font-bold">Boost: {stats.canBoost}</span>
            <span className="text-cyan-700 font-bold">Optimal: {stats.optimal}</span>
          </div>
        </div>
      </div>

      {/* Control Filter Bar */}
      <div className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-4">
        {/* Zone Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono font-bold text-slate-500 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Zone:
          </span>
          <button
            onClick={() => setActiveZoneFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
              activeZoneFilter === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            All Zones ({serverFleet.length})
          </button>
          <button
            onClick={() => setActiveZoneFilter('zone-a')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
              activeZoneFilter === 'zone-a'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            Zone A (Air)
          </button>
          <button
            onClick={() => setActiveZoneFilter('zone-b')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
              activeZoneFilter === 'zone-b'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Droplets className="w-3.5 h-3.5" />
            Zone B (Liquid)
          </button>
          <button
            onClick={() => setActiveZoneFilter('zone-c')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
              activeZoneFilter === 'zone-c'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Zone C (Hybrid)
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search server node, GPU, rack..."
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 pl-8 pr-3 py-1.5 rounded-xl text-xs font-mono focus:outline-none focus:border-cyan-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Requirement Directives Quick Filters */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-mono font-bold text-slate-500 uppercase tracking-wider">
          Action Requirement Filter:
        </span>
        <button
          onClick={() => setActiveRequirementFilter('all')}
          className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all ${
            activeRequirementFilter === 'all'
              ? 'bg-slate-900 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          All ({stats.total})
        </button>
        <button
          onClick={() => setActiveRequirementFilter('THROTTLE_REQUIRED')}
          className={`px-3 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
            activeRequirementFilter === 'THROTTLE_REQUIRED'
              ? 'bg-rose-600 text-white shadow-sm'
              : 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200'
          }`}
        >
          <ArrowDownCircle className="w-3.5 h-3.5" />
          Throttle Required ({stats.needThrottle})
        </button>
        <button
          onClick={() => setActiveRequirementFilter('BOOST_AVAILABLE')}
          className={`px-3 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
            activeRequirementFilter === 'BOOST_AVAILABLE'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200'
          }`}
        >
          <ArrowUpCircle className="w-3.5 h-3.5" />
          Boost Available ({stats.canBoost})
        </button>
        <button
          onClick={() => setActiveRequirementFilter('HOTSPOT')}
          className={`px-3 py-1 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
            activeRequirementFilter === 'HOTSPOT'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-200'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          Hotspots ({stats.hotChips})
        </button>
      </div>

      {/* Server Chassis Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredServers.map((server) => {
          const isHot = server.status === 'WARN_HOTSPOT' || server.status === 'CRITICAL_LIMIT';
          const isOvercooled = server.status === 'OVERCOOLED';
          const isNeedThrottle = server.actionRequirement.type === 'THROTTLE_REQUIRED';
          const isCanBoost = server.actionRequirement.type === 'BOOST_AVAILABLE';

          return (
            <div
              key={server.id}
              className={`glass-panel rounded-2xl border transition-all duration-200 flex flex-col justify-between relative overflow-hidden bg-white shadow-sm ${
                isHot
                  ? 'border-rose-300 ring-1 ring-rose-200'
                  : isOvercooled
                  ? 'border-emerald-300 ring-1 ring-emerald-200'
                  : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              {/* Header section of server card */}
              <div className="p-4 border-b border-slate-100">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-slate-900 tracking-wide">
                        {server.id}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                        {server.rackId} • {server.uPosition}
                      </span>
                    </div>
                    <div className="text-xs font-bold text-slate-700 mt-1 truncate">
                      {server.name}
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider flex-shrink-0 ${
                      isHot
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : isOvercooled
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                    }`}
                  >
                    {server.status.replace('_', ' ')}
                  </span>
                </div>

                {/* Directive / Requirement Banner */}
                <div
                  className={`mt-3 p-2.5 rounded-xl border text-xs font-mono flex items-start gap-2.5 ${
                    isNeedThrottle
                      ? 'bg-rose-50/80 border-rose-200 text-rose-900'
                      : isCanBoost
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {isNeedThrottle ? (
                      <ArrowDownCircle className="w-4 h-4 text-rose-600" />
                    ) : isCanBoost ? (
                      <ArrowUpCircle className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-cyan-600" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold flex items-center gap-1.5">
                      <span>{server.actionRequirement.label}</span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5 leading-snug font-medium">
                      {server.actionRequirement.reason}
                    </div>
                  </div>
                </div>
              </div>

              {/* Server Key Metrics */}
              <div className="p-4 space-y-3.5">
                {/* Temperature and Margin Bar */}
                <div className="grid grid-cols-3 gap-2 text-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Max Hotspot</span>
                    <span className={`text-base font-bold font-mono ${isHot ? 'text-rose-600' : 'text-slate-900'}`}>
                      {server.maxDieTemp}°C
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Avg Die Temp</span>
                    <span className="text-base font-bold font-mono text-slate-800">
                      {server.avgDieTemp}°C
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Thermal Margin</span>
                    <span className={`text-base font-bold font-mono ${server.thermalMarginSec < 360 ? 'text-rose-600' : 'text-cyan-700'}`}>
                      {server.thermalMarginFormatted}
                    </span>
                  </div>
                </div>

                {/* Workload Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-500 font-medium">Compute Workload:</span>
                    <span className="font-bold text-slate-900">{server.workloadPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        server.workloadPct > 85
                          ? 'bg-rose-500'
                          : server.workloadPct > 70
                          ? 'bg-amber-500'
                          : 'bg-cyan-500'
                      }`}
                      style={{ width: `${server.workloadPct}%` }}
                    />
                  </div>
                  {server.manualWorkloadOffsetPct !== 0 && (
                    <div className="text-[10px] font-mono text-cyan-700 font-bold text-right">
                      Manual Offset: {server.manualWorkloadOffsetPct > 0 ? `+${server.manualWorkloadOffsetPct}%` : `${server.manualWorkloadOffsetPct}%`}
                    </div>
                  )}
                </div>

                {/* Chips Snapshot Ribbon */}
                <div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 font-semibold mb-1.5">
                    <span>Installed Chips ({server.chips.length}):</span>
                    <span className="text-slate-800 font-bold">{server.totalPowerKw} kW Total</span>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    {server.chips.map((chip) => {
                      const isChipHot = chip.status === 'HOTSPOT' || chip.status === 'CRITICAL';
                      return (
                        <div
                          key={chip.id}
                          className={`p-1.5 rounded-lg border text-center font-mono ${
                            isChipHot
                              ? 'bg-rose-50 border-rose-300 text-rose-700'
                              : 'bg-slate-50 border-slate-200 text-slate-800'
                          }`}
                        >
                          <div className="text-[9px] text-slate-400 truncate">{chip.id.split('-').pop()}</div>
                          <div className="text-xs font-bold">{chip.dieTemp}°C</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {/* Throttle button */}
                  <button
                    onClick={() => adjustServerWorkload(server.id, -10)}
                    className="px-2.5 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-mono font-bold transition-all active:scale-95 flex items-center gap-1"
                    title="Throttle compute workload by -10%"
                  >
                    <ArrowDownCircle className="w-3 h-3" />
                    <span>Throttle (-10%)</span>
                  </button>

                  {/* Boost button */}
                  <button
                    onClick={() => adjustServerWorkload(server.id, +10)}
                    className="px-2.5 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-mono font-bold transition-all active:scale-95 flex items-center gap-1"
                    title="Boost compute workload by +10%"
                  >
                    <ArrowUpCircle className="w-3 h-3" />
                    <span>Boost (+10%)</span>
                  </button>

                  {/* Valve adjust */}
                  <button
                    onClick={() => adjustServerCooling(server.id, +10)}
                    className="p-1.5 rounded-xl bg-white hover:bg-slate-100 text-cyan-700 border border-slate-200 text-xs transition-all active:scale-95 shadow-sm"
                    title="Open Coolant Valve / Fan Speed +10%"
                  >
                    <Droplets className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={() => setInspectingServerId(server.id)}
                  className="px-3 py-1 rounded-xl bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-[11px] font-mono font-bold transition-all flex items-center gap-1 shadow-sm"
                >
                  <span>Dies</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Deep-Dive Chip Die Matrix Modal / Drawer */}
      {inspectingServer && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-4xl max-h-[90vh] rounded-2xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden animate-fadeIn">
            {/* Modal Header */}
            <div className="p-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-200">
                  <Cpu className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold font-mono text-slate-900">
                      {inspectingServer.id} — Internal Chip Die Architecture
                    </h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200">
                      {inspectingServer.rackId} • {inspectingServer.uPosition}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 font-medium">
                    {inspectingServer.name} • {inspectingServer.chips.length} Active Processing Units
                  </p>
                </div>
              </div>

              <button
                onClick={() => setInspectingServerId(null)}
                className="p-2 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Server Level Directive Callout */}
              <div className={`p-4 rounded-2xl border flex items-start justify-between gap-4 ${
                inspectingServer.actionRequirement.type === 'THROTTLE_REQUIRED'
                  ? 'bg-rose-50 border-rose-200 text-rose-900'
                  : inspectingServer.actionRequirement.type === 'BOOST_AVAILABLE'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}>
                <div className="flex items-start gap-3">
                  {inspectingServer.actionRequirement.type === 'THROTTLE_REQUIRED' ? (
                    <ArrowDownCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
                  ) : inspectingServer.actionRequirement.type === 'BOOST_AVAILABLE' ? (
                    <ArrowUpCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-cyan-600 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-mono text-xs font-bold block">
                      Requirement Directive: {inspectingServer.actionRequirement.label}
                    </span>
                    <p className="text-xs text-slate-600 mt-1 font-medium">
                      {inspectingServer.actionRequirement.reason}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => adjustServerWorkload(inspectingServer.id, -15)}
                    className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-mono font-bold transition-all shadow-sm"
                  >
                    Throttle (-15%)
                  </button>
                  <button
                    onClick={() => adjustServerWorkload(inspectingServer.id, +15)}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-mono font-bold transition-all shadow-sm"
                  >
                    Boost (+15%)
                  </button>
                </div>
              </div>

              {/* Silicon Die Grid */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold">
                  Individual Chip Die Thermals & Sockets ({inspectingServer.chips.length})
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {inspectingServer.chips.map((chip) => {
                    const isHot = chip.status === 'HOTSPOT' || chip.status === 'CRITICAL';
                    const isOvercooled = chip.status === 'OVERCOOLED';

                    return (
                      <div
                        key={chip.id}
                        className={`p-4 rounded-2xl border transition-all ${
                          isHot
                            ? 'bg-rose-50/50 border-rose-200'
                            : isOvercooled
                            ? 'bg-emerald-50/50 border-emerald-200'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-xs font-bold font-mono text-slate-900 block">
                              {chip.name}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">
                              {chip.id} • {chip.type}
                            </span>
                          </div>

                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                              isHot
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : isOvercooled
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-cyan-50 text-cyan-800 border border-cyan-200'
                            }`}
                          >
                            {chip.status}
                          </span>
                        </div>

                        {/* Metric Grid */}
                        <div className="grid grid-cols-4 gap-2 mt-3 text-center bg-white p-2.5 rounded-xl border border-slate-200">
                          <div>
                            <span className="text-[9px] font-mono text-slate-400 font-medium uppercase block">Die Temp</span>
                            <span className="text-sm font-bold font-mono text-slate-900">{chip.dieTemp}°C</span>
                          </div>
                          <div>
                            <span className="text-[9px] font-mono text-slate-400 font-medium uppercase block">Hotspot</span>
                            <span className={`text-sm font-bold font-mono ${isHot ? 'text-rose-600' : 'text-amber-600'}`}>
                              {chip.hotspotTemp}°C
                            </span>
                          </div>
                          <div>
                            <span className="text-[9px] font-mono text-slate-400 font-medium uppercase block">Power</span>
                            <span className="text-sm font-bold font-mono text-slate-800">{chip.powerWatts}W</span>
                          </div>
                          <div>
                            <span className="text-[9px] font-mono text-slate-400 font-medium uppercase block">Margin</span>
                            <span className="text-sm font-bold font-mono text-cyan-700">{chip.thermalMarginFormatted}</span>
                          </div>
                        </div>

                        {/* Chip Requirement Note */}
                        <div className="mt-3 flex items-center justify-between text-xs font-mono text-slate-600 pt-2 border-t border-slate-200">
                          <span className="text-[11px] text-slate-400">Clock: {chip.clockMhz} MHz</span>
                          <span className={isHot ? 'text-rose-700 font-bold' : isOvercooled ? 'text-emerald-700 font-bold' : 'text-slate-600'}>
                            {chip.actionRequirement.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setInspectingServerId(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-mono font-bold transition-colors shadow-sm"
              >
                Close Die Explorer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
