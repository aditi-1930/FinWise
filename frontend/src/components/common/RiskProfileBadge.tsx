import React from "react";
import { ShieldCheck, Flame, Scale } from "lucide-react";

interface Props {
  category?: string;
  score?: number;
  showScore?: boolean;
}

export const RiskProfileBadge: React.FC<Props> = ({ category = "MODERATE", score, showScore = true }) => {
  const cat = category.toUpperCase();

  if (cat === "CONSERVATIVE") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-400 border border-sky-500/30">
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>Conservative</span>
        {showScore && score !== undefined && <span className="text-[10px] font-mono opacity-80">({score})</span>}
      </span>
    );
  }

  if (cat === "AGGRESSIVE") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <Flame className="w-3.5 h-3.5" />
        <span>Aggressive</span>
        {showScore && score !== undefined && <span className="text-[10px] font-mono opacity-80">({score})</span>}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
      <Scale className="w-3.5 h-3.5" />
      <span>Moderate</span>
      {showScore && score !== undefined && <span className="text-[10px] font-mono opacity-80">({score})</span>}
    </span>
  );
};