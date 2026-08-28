import React, { useState } from 'react';
import { 
  Bell, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  CheckCircle2, 
  Search, 
  Filter, 
  Clock, 
  ShieldCheck, 
  Check, 
  Trash2,
  ChevronRight,
  X
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';
import { AlertItem } from '../../types';

export const AlertsView: React.FC = () => {
  const { alerts, acknowledgeAlert, resolveAlert, clearAllAlerts } = useSimulation();
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);

  const filteredAlerts = alerts.filter((a) => {
    if (filterSeverity !== 'all' && a.severity !== filterSeverity) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        a.issue.toLowerCase().includes(q) ||
        a.zoneName.toLowerCase().includes(q) ||
        a.rootCause.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const getSeverityBadge = (sev: AlertItem['severity']) => {
    switch (sev) {
      case 'critical':
        return (
          <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" /> CRITICAL
          </span>
        );
      case 'warning':
        return (
          <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" /> WARNING
          </span>
        );
      case 'info':
      default:
        return (
          <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
            <Info className="w-3 h-3" /> ADVISORY
          </span>
        );
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                THERMAL ALERT INCIDENT CENTER
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Autonomous Risk Detection & Event Dispatcher
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Real-time event logging generated directly by the physics anomaly detection layer. Click any alert to inspect root cause telemetry and apply automated mitigation setpoints.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={clearAllAlerts}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold transition-colors border border-slate-200 shadow-sm"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Mark All Resolved</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-3.5 rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 flex-1 max-w-md bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search alerts by issue, zone, or root cause..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none text-xs text-slate-800 font-medium focus:outline-none w-full font-mono placeholder:text-slate-400"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="text-slate-400 hover:text-slate-700">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Severity Filter Pills */}
        <div className="flex items-center gap-1.5">
          {(['all', 'critical', 'warning', 'info'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-3 py-1 rounded-lg text-xs font-mono uppercase font-bold transition-colors ${
                filterSeverity === sev
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Alert List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="glass-panel p-12 rounded-2xl border border-slate-200 bg-white shadow-sm text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
            <h3 className="text-base font-bold font-mono text-slate-900">No Active Alerts</h3>
            <p className="text-xs text-slate-600 font-medium">All heterogeneous thermal and mechanical telemetry is nominal.</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isCritical = alert.severity === 'critical';
            return (
              <div
                key={alert.id}
                onClick={() => setSelectedAlert(alert)}
                className={`glass-panel p-4 rounded-xl border transition-all cursor-pointer flex flex-wrap items-center justify-between gap-4 shadow-sm hover:border-blue-300 ${
                  isCritical
                    ? 'border-rose-200 bg-rose-50/40'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-4 min-w-[280px]">
                  {getSeverityBadge(alert.severity)}
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold font-mono text-slate-900">
                        {alert.issue}
                      </h4>
                    </div>
                    <span className="text-xs text-slate-500 font-mono font-medium block mt-0.5">
                      Zone: <strong className="text-slate-800 font-bold">{alert.zoneName}</strong> • Cause: {alert.rootCause}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 font-mono text-xs text-slate-500 font-medium">
                  <span className="text-[11px] bg-slate-50 px-2 py-1 rounded border border-slate-200 text-slate-700 font-bold">
                    {alert.metrics}
                  </span>

                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    <span>{alert.timestamp}</span>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    alert.status === 'RESOLVED' ? 'bg-slate-100 text-slate-500 border border-slate-200' :
                    alert.status === 'ACKNOWLEDGED' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                    'bg-rose-100 text-rose-800 border border-rose-200'
                  }`}>
                    {alert.status}
                  </span>

                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Alert Detail Modal / Inspector */}
      {selectedAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white max-w-lg w-full space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                {getSeverityBadge(selectedAlert.severity)}
                <span className="text-xs font-mono font-bold text-slate-400">ID: {selectedAlert.id}</span>
              </div>
              <button
                onClick={() => setSelectedAlert(null)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold font-mono text-slate-900">
                {selectedAlert.issue}
              </h3>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">MONITORED ZONE:</span>
                  <span className="text-blue-700 font-bold">{selectedAlert.zoneName}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">INFERRED ROOT CAUSE:</span>
                  <span className="text-slate-800 font-medium">{selectedAlert.rootCause}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] font-bold">CORRELATED TELEMETRY:</span>
                  <span className="text-amber-800 font-bold">{selectedAlert.metrics}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  acknowledgeAlert(selectedAlert.id);
                  setSelectedAlert(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-mono font-bold text-slate-700 transition-colors border border-slate-200"
              >
                Acknowledge Alert
              </button>

              <button
                onClick={() => {
                  resolveAlert(selectedAlert.id);
                  setSelectedAlert(null);
                }}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-bold transition-colors shadow-sm"
              >
                Resolve Incident
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
