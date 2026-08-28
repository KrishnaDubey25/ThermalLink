import React from 'react';
import { 
  Thermometer, 
  Droplet, 
  Gauge, 
  Activity, 
  Zap, 
  CloudRain, 
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Flame
} from 'lucide-react';
import { ZoneState } from '../../types';
import { Sparkline } from './Sparkline';

interface LiveSensorGridProps {
  zone: ZoneState;
}

export const LiveSensorGrid: React.FC<LiveSensorGridProps> = ({ zone }) => {
  const { current, history, config } = zone;

  const getStatusBadge = (status: 'Stable' | 'Normal' | 'Moderate' | 'Elevated' | 'Warning' | 'Critical') => {
    switch (status) {
      case 'Critical':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">Critical</span>;
      case 'Warning':
      case 'Elevated':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-800 border border-amber-200">{status}</span>;
      case 'Moderate':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-50 text-cyan-800 border border-cyan-200">Moderate</span>;
      case 'Stable':
      case 'Normal':
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">{status}</span>;
    }
  };

  // Evaluate individual sensor statuses
  const tempStatus = current.temperature >= config.criticalTemp ? 'Critical' : current.temperature >= config.warningTemp ? 'Warning' : 'Stable';
  const flowStatus = current.flowRate < config.nominalFlowRate * 0.6 ? 'Critical' : current.flowRate < config.nominalFlowRate * 0.8 ? 'Warning' : 'Normal';
  const pressStatus = current.pressure > 280 ? 'Elevated' : current.pressure < 80 ? 'Warning' : 'Normal';
  const vibStatus = current.vibration > 3.8 ? 'Critical' : current.vibration > 2.2 ? 'Warning' : 'Normal';
  const pwrStatus = current.powerKw > 7.5 ? 'Elevated' : current.powerKw > 5.0 ? 'Moderate' : 'Normal';
  const humStatus = current.humidity > 65 || current.humidity < 35 ? 'Warning' : 'Normal';
  const loadStatus = current.workloadPct > 85 ? 'Elevated' : current.workloadPct > 60 ? 'Moderate' : 'Normal';

  const sensorCards = [
    {
      id: 'sensor-temp',
      name: 'Temperature',
      icon: Thermometer,
      value: `${current.temperature.toFixed(1)}°C`,
      sublabel: `Limit: ${config.criticalTemp}°C`,
      status: tempStatus,
      data: history.map((h) => h.temperature),
      color: tempStatus === 'Critical' ? '#e11d48' : tempStatus === 'Warning' ? '#d97706' : '#0284c7',
    },
    {
      id: 'sensor-flow',
      name: config.id === 'zone-a' ? 'Airflow Velocity' : 'Coolant Flow Rate',
      icon: Droplet,
      value: `${current.flowRate.toFixed(1)} ${config.id === 'zone-a' ? 'CFM' : 'L/min'}`,
      sublabel: `Nominal: ${config.nominalFlowRate} ${config.id === 'zone-a' ? 'CFM' : 'L/min'}`,
      status: flowStatus,
      data: history.map((h) => h.flowRate),
      color: flowStatus === 'Critical' ? '#e11d48' : flowStatus === 'Warning' ? '#d97706' : '#10b981',
    },
    {
      id: 'sensor-press',
      name: 'Loop Pressure',
      icon: Gauge,
      value: `${current.pressure.toFixed(1)} kPa`,
      sublabel: 'ASME B31.3: 320 kPa',
      status: pressStatus,
      data: history.map((h) => h.pressure),
      color: pressStatus === 'Warning' || pressStatus === 'Elevated' ? '#d97706' : '#2563eb',
    },
    {
      id: 'sensor-vib',
      name: 'Pump/Fan Vibration',
      icon: Activity,
      value: `${current.vibration.toFixed(2)} mm/s`,
      sublabel: 'ISO 10816: 4.5 mm/s',
      status: vibStatus,
      data: history.map((h) => h.vibration),
      color: vibStatus === 'Critical' ? '#e11d48' : vibStatus === 'Warning' ? '#d97706' : '#7c3aed',
    },
    {
      id: 'sensor-pwr',
      name: 'Total Power Draw',
      icon: Zap,
      value: `${current.powerKw.toFixed(2)} kW`,
      sublabel: `Cooling: ${current.coolingEnergyKw} kW`,
      status: pwrStatus,
      data: history.map((h) => h.powerKw),
      color: pwrStatus === 'Elevated' ? '#d97706' : '#0284c7',
    },
    {
      id: 'sensor-hum',
      name: 'Ambient Humidity',
      icon: CloudRain,
      value: `${current.humidity.toFixed(1)}% RH`,
      sublabel: 'Envelope: 40 - 60%',
      status: humStatus,
      data: history.map((h) => h.humidity),
      color: '#10b981',
    },
    {
      id: 'sensor-load',
      name: 'IT / GPU Compute Load',
      icon: Cpu,
      value: `${current.workloadPct}%`,
      sublabel: `PUE Index: ${current.pue.toFixed(2)}`,
      status: loadStatus,
      data: history.map((h) => h.workloadPct),
      color: loadStatus === 'Elevated' ? '#d97706' : '#4f46e5',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
      {sensorCards.map((sensor) => {
        const Icon = sensor.icon;
        return (
          <div
            key={sensor.id}
            className="glass-panel p-4 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700">
                    <Icon className="w-4 h-4 text-cyan-700" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 font-mono">
                    {sensor.name}
                  </span>
                </div>
                {getStatusBadge(sensor.status as any)}
              </div>

              <div className="flex items-baseline justify-between mt-2">
                <div className="text-2xl font-extrabold font-mono text-slate-900 tracking-tight">
                  {sensor.value}
                </div>
                <span className="text-[10px] text-slate-400 font-mono font-medium">
                  {sensor.sublabel}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <div className="flex items-center justify-between text-[9px] font-mono text-slate-400 mb-1 font-semibold">
                <span>TREND (60s)</span>
                <span className="text-cyan-700">SMOOTHED</span>
              </div>
              <Sparkline data={sensor.data} height={32} color={sensor.color} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
