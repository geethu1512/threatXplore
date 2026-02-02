
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line
} from 'recharts';
import { RiskFactor, ConfidenceStep, HeatmapItem } from '../types';

interface GaugeProps {
  score: number;
  label: string;
}

export const GaugeChart: React.FC<GaugeProps> = ({ score, label }) => {
  const radius = 100;
  const strokeWidth = 16;
  const innerRadius = radius - strokeWidth;
  
  // Start and end angles for the semi-circle (in degrees)
  // 180 is left, 360 (0) is right
  const startAngle = 180;
  const endAngle = 360;
  const range = endAngle - startAngle;
  
  // Convert polar coordinates to cartesian for SVG path
  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0;
    return {
      x: centerX + radius * Math.cos(angleInRadians),
      y: centerY + radius * Math.sin(angleInRadians),
    };
  };

  const describeArc = (x: number, y: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(x, y, radius, endAngle);
    const end = polarToCartesian(x, y, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    return [
      "M", start.x, start.y, 
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(" ");
  };

  const currentAngle = startAngle + (score / 100) * range;
  const backgroundPath = describeArc(radius, radius, innerRadius, startAngle, endAngle);
  const progressPath = describeArc(radius, radius, innerRadius, startAngle, currentAngle);

  const getColor = (s: number) => {
    if (s < 35) return '#22c55e'; // Green
    if (s < 70) return '#eab308'; // Yellow
    return '#ef4444'; // Red
  };

  const getStatusText = (s: number) => {
    if (s < 35) return 'LOW RISK';
    if (s < 70) return 'ELEVATED RISK';
    return 'CRITICAL THREAT';
  };

  // Generate Ticks
  const ticks = [0, 25, 50, 75, 100];

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-slate-900/50 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
      <div className="relative w-full h-44 flex justify-center items-end">
        <svg viewBox={`0 0 ${radius * 2} ${radius + 20}`} className="w-full h-full max-w-[280px]">
          {/* Background Track */}
          <path
            d={backgroundPath}
            fill="none"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />
          {/* Progress Path */}
          <path
            d={progressPath}
            fill="none"
            stroke={getColor(score)}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
          
          {/* Ticks and Labels */}
          {ticks.map((tick) => {
            const angle = startAngle + (tick / 100) * range;
            const outer = polarToCartesian(radius, radius, innerRadius + 12, angle);
            const labelPos = polarToCartesian(radius, radius, innerRadius + 28, angle);
            
            return (
              <g key={tick}>
                <circle cx={outer.x} cy={outer.y} r="1.5" fill="#475569" />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill="#94a3b8"
                  fontSize="10"
                  textAnchor="middle"
                  className="font-mono font-medium"
                >
                  {tick}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Center Text Overlay */}
        <div className="absolute inset-x-0 bottom-6 flex flex-col items-center justify-center">
          <span className="text-5xl font-black tracking-tighter" style={{ color: getColor(score) }}>
            {score}<span className="text-2xl ml-0.5">%</span>
          </span>
          <div className="mt-2 px-3 py-1 bg-slate-800/80 rounded-full border border-slate-700/50">
            <span className="text-[10px] font-bold tracking-widest uppercase opacity-80" style={{ color: getColor(score) }}>
              {getStatusText(score)}
            </span>
          </div>
        </div>
      </div>
      
      <div className="mt-4 text-center">
        <span className="text-xs uppercase font-bold tracking-[0.2em] text-slate-500">{label}</span>
      </div>
    </div>
  );
};

export const FactorBarChart: React.FC<{ factors: RiskFactor[] }> = ({ factors }) => (
  <div className="h-64 w-full mt-4">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={factors} layout="vertical" margin={{ left: 10, right: 30, top: 10, bottom: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} opacity={0.3} />
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis 
          dataKey="name" 
          type="category" 
          stroke="#94a3b8" 
          fontSize={11} 
          width={130}
          tickLine={false}
          axisLine={false}
        />
        <Tooltip 
          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
          contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.5)' }}
          itemStyle={{ color: '#f1f5f9' }}
        />
        <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
          {factors.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.value > 60 ? '#ef4444' : entry.value > 30 ? '#eab308' : '#22c55e'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  </div>
);

export const ConfidenceLineChart: React.FC<{ data: ConfidenceStep[] }> = ({ data }) => (
  <div className="h-48 w-full mt-4">
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
        <XAxis dataKey="stage" stroke="#94a3b8" fontSize={10} tickLine={false} />
        <YAxis stroke="#94a3b8" fontSize={10} domain={[0, 100]} tickLine={false} />
        <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }} />
        <Line 
          type="monotone" 
          dataKey="confidence" 
          stroke="#3b82f6" 
          strokeWidth={4} 
          dot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#0f172a' }} 
          activeDot={{ r: 8, strokeWidth: 0 }}
        />
      </LineChart>
    </ResponsiveContainer>
  </div>
);

export const RiskHeatmap: React.FC<{ items: HeatmapItem[] }> = ({ items }) => (
  <div className="grid grid-cols-2 gap-4 mt-6">
    {items.map((item) => (
      <div key={item.category} className="group flex flex-col p-4 rounded-xl border border-slate-800 bg-slate-900/40 hover:bg-slate-800/50 transition-all duration-300">
        <span className="text-[10px] text-slate-500 mb-3 uppercase font-bold tracking-widest">{item.category}</span>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2.5 bg-slate-800 rounded-full overflow-hidden shadow-inner">
            <div 
              className="h-full transition-all duration-1500 ease-out"
              style={{ 
                width: `${item.score}%`, 
                backgroundColor: item.score > 70 ? '#ef4444' : item.score > 35 ? '#eab308' : '#22c55e' 
              }} 
            />
          </div>
          <span className="text-xs font-mono font-bold text-slate-300">{Math.round(item.score)}%</span>
        </div>
      </div>
    ))}
  </div>
);
