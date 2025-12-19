
import React from 'react';

interface ProgressBarProps {
  label: string;
  score: number;
  description?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  label, 
  score, 
  description
}) => {
  // Dynamic color logic: 0-33 Red, 33-73 Orange, 74-100 Green
  const getColorClass = (val: number) => {
    if (val <= 33.33) return "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.4)]";
    if (val <= 73) return "bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]";
    return "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]";
  };

  const getTextColorClass = (val: number) => {
    if (val <= 33.33) return "text-rose-400";
    if (val <= 73) return "text-orange-400";
    return "text-emerald-400";
  };

  return (
    <div className="mb-4 group">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors">{label}</span>
        <span className={`text-xs font-bold ${getTextColorClass(score)}`}>{score.toFixed(1)}/100</span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700/50">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ease-out ${getColorClass(score)}`} 
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        ></div>
      </div>
      {description && <p className="mt-1 text-[10px] text-slate-500 italic opacity-0 group-hover:opacity-100 transition-opacity duration-300 leading-tight">{description}</p>}
    </div>
  );
};

export default ProgressBar;
