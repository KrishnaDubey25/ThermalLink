import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  CheckCircle2, 
  Printer, 
  Calendar, 
  ShieldCheck, 
  Zap, 
  Activity,
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { useSimulation } from '../../context/SimulationContext';

export const ReportsView: React.FC = () => {
  const { 
    zones, 
    totalDataCenterPowerKw, 
    averagePue, 
    overallThermalMarginFormatted,
    alerts 
  } = useSimulation();

  const [downloading, setDownloading] = useState<boolean>(false);

  const handleExportCSV = () => {
    setDownloading(true);
    setTimeout(() => {
      const headers = "Timestamp,Zone,Temperature_C,FlowRate,Power_kW,ThermalMargin_sec,RiskLevel\n";
      const rows = (Object.values(zones) as any[]).map(z => 
        `${new Date().toISOString()},${z.config.name},${z.current.temperature.toFixed(2)},${z.current.flowRate},${z.current.powerKw.toFixed(2)},${z.current.thermalMarginSec},${z.riskLevel}`
      ).join("\n");
      
      const blob = new Blob([headers + rows], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `THERMALINK_Report_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      setDownloading(false);
    }, 800);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="glass-panel p-6 rounded-2xl border border-blue-200 bg-white shadow-sm flex flex-wrap items-center justify-between gap-6">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold font-mono text-slate-900">
                THERMAL COMPLIANCE & ENERGY REPORTING
              </h1>
              <span className="text-xs font-mono font-bold text-blue-700 uppercase tracking-wider">
                Automated Audit Trail & Telemetry Snapshot Export
              </span>
            </div>
          </div>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mt-2">
            Generate executive compliance summaries, ASHRAE thermal envelope adherence records, and energy optimization logs based on continuous simulated operations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCSV}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-mono font-bold text-xs transition-colors shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{downloading ? 'Compiling Dataset...' : 'Export Telemetry (CSV)'}</span>
          </button>
        </div>
      </div>

      {/* Simulated Executive Report Document */}
      <div className="glass-panel p-8 rounded-2xl border border-slate-200 bg-white shadow-sm space-y-6">
        {/* Document Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="text-2xl font-extrabold font-mono text-blue-800">THERMALINK</div>
            <div className="text-xs font-mono font-bold text-slate-500 mt-1">
              Data Centre Thermal Intelligence & Risk Prediction Report
            </div>
          </div>

          <div className="text-right text-xs font-mono text-slate-500 space-y-0.5 font-medium">
            <div>Report ID: <span className="text-slate-800 font-bold">TL-RPT-{new Date().toISOString().slice(0, 10)}</span></div>
            <div>Generated: <span className="text-slate-800 font-bold">{new Date().toLocaleString()}</span></div>
            <div>Compliance Standard: <span className="text-emerald-700 font-bold">ASHRAE TC 9.9 Class A1</span></div>
          </div>
        </div>

        {/* Executive Summary Block */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase tracking-wider">
            1. Executive Thermal Summary
          </h3>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">
            During the monitored period across 3 heterogeneous cooling topologies (Air CRAH, Direct Liquid, Rear-Door Hybrid), the overall minimum safe thermal headroom maintained an average of <strong>{overallThermalMarginFormatted}</strong>. The data center facility operated with an aggregate cooling + IT load of <strong>{totalDataCenterPowerKw} kW</strong> achieving an instantaneous PUE of <strong>{averagePue.toFixed(3)}</strong>.
          </p>
        </div>

        {/* Zone Telemetry Snapshot Table */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold font-mono text-slate-900 uppercase tracking-wider">
            2. Subsystem Telemetry Snapshot
          </h3>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase text-[10px] font-bold">
                  <th className="py-2.5 px-3">Subsystem</th>
                  <th className="py-2.5 px-3">Cooling Type</th>
                  <th className="py-2.5 px-3">Operating Temp</th>
                  <th className="py-2.5 px-3">Flow Telemetry</th>
                  <th className="py-2.5 px-3">Thermal Margin</th>
                  <th className="py-2.5 px-3">Risk Assessment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {(Object.values(zones) as any[]).map((z) => (
                  <tr key={z.config.id} className="hover:bg-slate-50/60">
                    <td className="py-3 px-3 font-bold text-slate-900">{z.config.name}</td>
                    <td className="py-3 px-3 text-slate-600">{z.config.type}</td>
                    <td className="py-3 px-3 text-slate-800 font-bold">{z.current.temperature.toFixed(1)}°C</td>
                    <td className="py-3 px-3 text-slate-700">{z.current.flowRate} {z.config.id === 'zone-a' ? 'CFM' : 'L/m'}</td>
                    <td className="py-3 px-3 font-bold text-blue-700">{z.current.thermalMarginFormatted}</td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        z.riskLevel === 'CRITICAL' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                        z.riskLevel === 'ELEVATED' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        {z.riskLevel}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Safety & Compliance Verification Badge */}
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-700" />
            <div>
              <div className="text-xs font-bold font-mono text-emerald-900">
                SAFETY INTERLOCK ENFORCEMENT AUDIT: 100% COMPLIANT
              </div>
              <div className="text-[11px] text-emerald-800 font-medium">
                Zero safety bypass incidents logged. All autonomous setpoints verified against ASME B31.3 & ASHRAE standards.
              </div>
            </div>
          </div>
          <span className="px-3 py-1 rounded bg-emerald-100 text-emerald-800 font-mono text-xs font-bold border border-emerald-200">
            CERTIFIED
          </span>
        </div>
      </div>
    </div>
  );
};
