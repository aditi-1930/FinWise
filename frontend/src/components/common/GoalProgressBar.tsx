import React from "react";

interface Props {
  currentAmount: number;
  targetAmount: number;
  percentComplete?: number;
}

export const GoalProgressBar: React.FC<Props> = ({ currentAmount, targetAmount, percentComplete }) => {
  const pct = percentComplete !== undefined
    ? percentComplete
    : targetAmount > 0
    ? Math.min(100, Math.round((currentAmount / targetAmount) * 100))
    : 0;

  return (
    <div className="w-full space-y-1.5">
      <div className="flex justify-between items-center text-xs">
        <span className="text-slate-400">
          Saved: <strong className="text-slate-200">₹{Number(currentAmount).toLocaleString("en-IN")}</strong>
        </span>
        <span className="font-mono font-bold text-emerald-400">{pct}%</span>
      </div>
      <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-700/50">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            pct >= 100
              ? "bg-gradient-to-r from-emerald-400 to-teal-300"
              : pct >= 50
              ? "bg-gradient-to-r from-emerald-500 to-teal-500"
              : "bg-gradient-to-r from-teal-600 to-emerald-600"
          }`}
          style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
        />
      </div>
      <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
        <span>0</span>
        <span>Target: ₹{Number(targetAmount).toLocaleString("en-IN")}</span>
      </div>
    </div>
  );
};