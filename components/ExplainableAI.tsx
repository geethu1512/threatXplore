
import React from 'react';
import { ScanResult, SeverityLevel } from '../types';
import { AlertTriangle, ShieldCheck, Zap, Fingerprint, Activity, Terminal, Users, Info, MousePointer2, AlertCircle, ShieldAlert } from 'lucide-react';

export const ThreatStoryMode: React.FC<{ story: ScanResult['story'] }> = ({ story }) => (
  <div className="space-y-6">
    {story.map((step, idx) => {
      const isLast = idx === story.length - 1;
      const isCritical = idx >= 2; // Usually the payload/exfiltration phase
      
      return (
        <div key={idx} className="relative pl-10">
          {/* Timeline Connector */}
          {!isLast && (
            <div className="absolute left-[18px] top-8 bottom-[-24px] w-0.5 bg-gradient-to-b from-slate-700 to-transparent" />
          )}
          
          {/* Step Icon Container */}
          <div className={`absolute left-0 top-0 w-9 h-9 rounded-xl flex items-center justify-center border transition-all duration-500 shadow-lg ${
            isCritical ? 'bg-red-950/40 border-red-500/30' : 'bg-blue-950/40 border-blue-500/30'
          }`}>
            {idx === 0 && <AlertCircle className="w-4 h-4 text-blue-400" />}
            {idx === 1 && <MousePointer2 className="w-4 h-4 text-blue-400" />}
            {idx === 2 && <ShieldAlert className={`w-4 h-4 ${isCritical ? 'text-red-400' : 'text-blue-400'}`} />}
            {idx >= 3 && <Zap className="w-4 h-4 text-red-400 animate-pulse" />}
          </div>

          <div className="pt-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className={`text-xs font-black uppercase tracking-widest ${isCritical ? 'text-red-400' : 'text-blue-400'}`}>
                {step.stage}
              </h4>
              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase border ${
                isCritical ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-blue-500/10 border-blue-500/20 text-blue-400'
              }`}>
                {isCritical ? 'Critical' : 'Phase ' + (idx + 1)}
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              {step.description}
            </p>
          </div>
        </div>
      );
    })}
  </div>
);

export const CommunityImpact: React.FC<{ count: number; status: string }> = ({ count, status }) => {
  const isHigh = count > 1000;
  const isZero = count === 0;

  return (
    <div className={`p-4 rounded-xl border transition-all ${
      isZero ? 'bg-slate-900/40 border-slate-800' : 
      isHigh ? 'bg-red-500/10 border-red-500/30' : 'bg-amber-500/10 border-amber-500/30'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Users className={`${isZero ? 'text-slate-500' : isHigh ? 'text-red-500' : 'text-amber-500'} w-5 h-5`} />
          <h3 className="text-md font-semibold">Community Impact</h3>
        </div>
        {!isZero && (
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-950 rounded-full border border-slate-800">
            <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Live Tracking</span>
          </div>
        )}
      </div>
      
      <div className="flex flex-col gap-1">
        <span className={`text-3xl font-black ${isZero ? 'text-slate-600' : 'text-white'}`}>
          {isZero ? 'N/A' : count.toLocaleString()}
        </span>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
          {isZero ? 'No reported incidents' : 'Estimated users targeted globally'}
        </span>
      </div>

      {!isZero && (
        <div className="mt-4 p-3 bg-slate-950/40 rounded-lg border border-slate-800/50 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-blue-400 mt-0.5" />
          <p className="text-[11px] text-slate-400 leading-tight">
            This metric represents unique hits detected across the ThreatX Global Intelligence Network in the last 24 hours.
          </p>
        </div>
      )}
    </div>
  );
};

export const OutcomeSimulation: React.FC<{ simulation: ScanResult['simulation'] }> = ({ simulation }) => (
  <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800">
    <div className="flex items-center gap-3 mb-4">
      <Zap className="text-amber-400 w-5 h-5" />
      <h3 className="text-md font-semibold">Attack Outcome Simulation</h3>
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div className="p-3 bg-slate-800/50 rounded-lg">
        <span className="text-xs text-slate-400 block mb-1">POSSIBLE IMPACT</span>
        <span className="text-sm font-medium text-slate-100">{simulation.outcome}</span>
      </div>
      <div className="p-3 bg-slate-800/50 rounded-lg">
        <span className="text-xs text-slate-400 block mb-1">PROBABILITY</span>
        <span className="text-sm font-medium text-slate-100">{Math.round(simulation.probability * 100)}%</span>
      </div>
    </div>
    <div className="mt-4 flex items-center justify-between">
       <span className="text-xs text-slate-400">SEVERITY LEVEL</span>
       <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
         simulation.severity === 'Critical' ? 'bg-red-500/20 text-red-500' :
         simulation.severity === 'High' ? 'bg-orange-500/20 text-orange-500' :
         'bg-blue-500/20 text-blue-500'
       }`}>
         {simulation.severity}
       </span>
    </div>
  </div>
);

export const DNAFingerprint: React.FC<{ tags: string[] }> = ({ tags }) => (
  <div className="flex flex-wrap gap-2">
    {tags.map((tag, idx) => (
      <div key={idx} className="flex items-center gap-1.5 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
        <Fingerprint className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-xs font-mono text-slate-300">{tag}</span>
      </div>
    ))}
  </div>
);

export const SecurityCoach: React.FC<{ tip: string }> = ({ tip }) => (
  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 flex gap-4">
    <div className="mt-1">
      <ShieldCheck className="text-blue-400 w-6 h-6" />
    </div>
    <div>
      <h4 className="text-sm font-bold text-blue-400 mb-1">AI Security Coach</h4>
      <p className="text-sm text-blue-100/80">{tip}</p>
    </div>
  </div>
);
