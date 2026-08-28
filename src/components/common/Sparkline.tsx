import React from 'react';

interface SparklineProps {
  data: number[];
  width?: number | string;
  height?: number;
  color?: string;
  fillColor?: string;
  showPoints?: boolean;
  strokeWidth?: number;
  warningThreshold?: number;
  criticalThreshold?: number;
  min?: number;
  max?: number;
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  width = '100%',
  height = 40,
  color = '#06b6d4',
  fillColor = 'rgba(6, 182, 212, 0.12)',
  showPoints = false,
  strokeWidth = 2,
  warningThreshold,
  criticalThreshold,
  min: customMin,
  max: customMax,
}) => {
  if (!data || data.length === 0) {
    return <div className="h-10 flex items-center justify-center text-xs text-slate-500 font-mono">No data</div>;
  }

  const svgWidth = 200;
  const svgHeight = height;
  const padding = 4;

  const validData = data.filter((v) => typeof v === 'number' && !isNaN(v));
  if (validData.length < 2) {
    return <div className="h-10 flex items-center justify-center text-xs text-slate-500 font-mono">Calibrating...</div>;
  }

  const computedMin = customMin !== undefined ? customMin : Math.min(...validData);
  const computedMax = customMax !== undefined ? customMax : Math.max(...validData);
  const range = computedMax - computedMin === 0 ? 1 : computedMax - computedMin;

  const points = validData.map((val, idx) => {
    const x = padding + (idx / (validData.length - 1)) * (svgWidth - padding * 2);
    const y = svgHeight - padding - ((val - computedMin) / range) * (svgHeight - padding * 2);
    return { x, y, val };
  });

  const pathD = points.reduce((acc, p, idx) => {
    if (idx === 0) return `M ${p.x} ${p.y}`;
    // Catmull-Rom or cubic Bezier smoothing
    const prev = points[idx - 1];
    const cpX1 = prev.x + (p.x - prev.x) / 2;
    const cpY1 = prev.y;
    const cpX2 = prev.x + (p.x - prev.x) / 2;
    const cpY2 = p.y;
    return `${acc} C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p.x} ${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x} ${svgHeight} L ${points[0].x} ${svgHeight} Z`;

  // Calculate threshold Y positions
  const getThresholdY = (thresh: number) => {
    return svgHeight - padding - ((thresh - computedMin) / range) * (svgHeight - padding * 2);
  };

  return (
    <svg 
      viewBox={`0 0 ${svgWidth} ${svgHeight}`} 
      className="w-full overflow-visible"
      style={{ height: `${height}px` }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`grad-${color.replace(/[^a-zA-Z0-9]/g, '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {/* Threshold lines */}
      {warningThreshold !== undefined && warningThreshold >= computedMin && warningThreshold <= computedMax && (
        <line
          x1="0"
          y1={getThresholdY(warningThreshold)}
          x2={svgWidth}
          y2={getThresholdY(warningThreshold)}
          stroke="#f59e0b"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.6"
        />
      )}

      {criticalThreshold !== undefined && criticalThreshold >= computedMin && criticalThreshold <= computedMax && (
        <line
          x1="0"
          y1={getThresholdY(criticalThreshold)}
          x2={svgWidth}
          y2={getThresholdY(criticalThreshold)}
          stroke="#ef4444"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.6"
        />
      )}

      {/* Area fill */}
      <path d={areaD} fill={`url(#grad-${color.replace(/[^a-zA-Z0-9]/g, '')})`} />

      {/* Stroke Line */}
      <path d={pathD} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />

      {/* Current point pulsing dot */}
      {points.length > 0 && (
        <g>
          <circle 
            cx={points[points.length - 1].x} 
            cy={points[points.length - 1].y} 
            r="3.5" 
            fill={color} 
            className="animate-pulse"
          />
          <circle 
            cx={points[points.length - 1].x} 
            cy={points[points.length - 1].y} 
            r="6" 
            fill="none" 
            stroke={color}
            strokeWidth="1"
            opacity="0.5"
          />
        </g>
      )}
    </svg>
  );
};
