import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Target,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  ChevronRight,
  AlertCircle,
  Lightbulb,
  Building2,
  CheckCircle2,
  PlusCircle,
} from "lucide-react";
import { useProfile, useGoals } from "../hooks/index";
import { RiskProfileBadge } from "../components/common/RiskProfileBadge";
import { GoalProgressBar } from "../components/common/GoalProgressBar";

export const Dashboard: React.FC = () => {
  const { profile, healthAnalysis, isLoading: profileLoading } = useProfile();
  const { goals, addContribution, isLoading: goalsLoading } = useGoals();

  const [contribGoalId, setContribGoalId] = useState<number | null>(null);
  const [contribAmount, setContribAmount] = useState("");
  const [contribSubmitting, setContribSubmitting] = useState(false);

  if (profileLoading || goalsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
          <span className="text-sm text-slate-400 font-mono">Loading financial intelligence...</span>
        </div>
      </div>
    );
  }

  const score = healthAnalysis?.score ?? 0;
  const activeGoals = goals.filter((g) => g.status === "ACTIVE");

  const handleQuickContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contribGoalId || !contribAmount) return;
    setContribSubmitting(true);
    try {
      await addContribution({
        goalId: contribGoalId,
        data: { amount: parseFloat(contribAmount), source: "Quick Dashboard Contribution" },
      });
      setContribGoalId(null);
      setContribAmount("");
    } catch (err) {
      console.error(err);
    } finally {
      setContribSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-800/80 to-slate-900 border border-slate-800 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1 relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-emerald-400 font-semibold uppercase tracking-wider">
              Financial Status Overview
            </span>
            <RiskProfileBadge category={profile?.riskProfile?.category} score={profile?.riskProfile?.score} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Financial Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-2xl">
            Real-time balance sheet analysis, deterministic goal progress tracking, and AI-powered loan tradeoff simulations.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <Link
            to="/simulator"
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Launch Simulator</span>
          </Link>
          <Link
            to="/assistant"
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold rounded-xl text-xs transition border border-teal-500/30 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>Ask Assistant</span>
          </Link>
        </div>
      </div>

      {/* Grid: Health Score & Net Worth Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Card 1: Health Score Gauge */}
        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-sm text-slate-200">Financial Health Score</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Weighted (0-100)</span>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative w-28 h-28 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-700"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={`${
                    score >= 70 ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-rose-400"
                  } transition-all duration-1000 ease-out`}
                  strokeDasharray={`${score}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-2xl font-black text-white">{score}</span>
                <span className="text-[9px] font-mono text-slate-400">/ 100</span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300 w-full">
              <div className="flex justify-between border-b border-slate-700/50 pb-1">
                <span className="text-slate-400">Savings Rate (30 pts):</span>
                <span className="font-semibold text-emerald-400">{healthAnalysis?.breakdown.savingsScore} pts</span>
              </div>
              <div className="flex justify-between border-b border-slate-700/50 pb-1">
                <span className="text-slate-400">Debt to Income (25 pts):</span>
                <span className="font-semibold text-emerald-400">{healthAnalysis?.breakdown.debtScore} pts</span>
              </div>
              <div className="flex justify-between border-b border-slate-700/50 pb-1">
                <span className="text-slate-400">Emergency Fund (20 pts):</span>
                <span className="font-semibold text-emerald-400">{healthAnalysis?.breakdown.emergencyScore} pts</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Insurance Cover (10 pts):</span>
                <span className="font-semibold text-emerald-400">{healthAnalysis?.breakdown.insuranceScore} pts</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 bg-slate-900/50 p-2.5 rounded-xl border border-slate-800">
            {score >= 70
              ? "✨ Solid financial foundation. Your debt load is well contained and emergency reserves meet the 6-month benchmark."
              : "⚠️ Optimize savings or lower revolving debt to improve your financial security score."}
          </p>
        </div>

        {/* Card 2: Net Worth Breakdown */}
        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="w-5 h-5 text-teal-400" />
              <h3 className="font-bold text-sm text-slate-200">Net Worth Balance</h3>
            </div>
            <Link to="/profile" className="text-xs text-emerald-400 hover:underline flex items-center gap-0.5">
              <span>View details</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-1">
            <span className="text-xs text-slate-400">Calculated Net Worth</span>
            <div className="text-3xl font-black tracking-tight text-white">
              ₹{Number(profile?.netWorth ?? 0).toLocaleString("en-IN")}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-2xl">
              <span className="text-[10px] text-emerald-300 block font-semibold">Total Assets</span>
              <span className="text-base font-bold text-emerald-400">
                ₹{Number(profile?.totalAssets ?? 0).toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">{profile?.assets?.length ?? 0} holdings</span>
            </div>
            <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-2xl">
              <span className="text-[10px] text-rose-300 block font-semibold">Total Liabilities</span>
              <span className="text-base font-bold text-rose-400">
                ₹{Number(profile?.totalLiabilities ?? 0).toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">EMI: ₹{Number(profile?.totalMonthlyEMI ?? 0).toLocaleString("en-IN")}/mo</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-700/50 text-slate-300">
            <span>Monthly Surplus:</span>
            <span className="font-bold text-emerald-400">
              ₹{Math.max(0, Number(profile?.monthlyIncome ?? 0) - Number(profile?.monthlyExpenses ?? 0)).toLocaleString("en-IN")}/mo
            </span>
          </div>
        </div>

        {/* Card 3: Quick Action / Insights */}
        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-amber-400" />
              <h3 className="font-bold text-sm text-slate-200">Recommended Next Steps</h3>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 text-[10px] font-mono font-semibold">
              Engine Output
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                "Buy Now vs Wait" Simulation
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                With your current cash surplus, saving for 6 months before taking a vehicle or home loan can save substantial interest.
              </p>
            </div>

            <div className="p-3 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-1">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                Bank Rates Comparison
              </span>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Compare verified loan interest rates from SBI, HDFC, ICICI, and Axis Bank with live computed EMIs.
              </p>
            </div>
          </div>

          <Link
            to="/products"
            className="w-full py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition"
          >
            <span>Explore Loan & Insurance Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Active Financial Goals Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-400" />
              <span>Active Goals & Milestones</span>
            </h2>
            <p className="text-xs text-slate-400">
              Contribution ledgers and deterministic progress tracking
            </p>
          </div>
          <Link
            to="/goals/create"
            className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Goal</span>
          </Link>
        </div>

        {activeGoals.length === 0 ? (
          <div className="p-8 text-center bg-slate-800/40 rounded-3xl border border-slate-800 space-y-3">
            <p className="text-sm text-slate-400">You don't have any active goals yet.</p>
            <Link
              to="/goals/create"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl"
            >
              Create your first goal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeGoals.map((goal) => (
              <div
                key={goal.id}
                className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 hover:border-slate-600 transition shadow-lg flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {goal.goalType}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Target: {new Date(goal.targetDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <h3 className="font-bold text-base text-slate-100 group-hover:text-emerald-400 transition">
                    {goal.name}
                  </h3>
                </div>

                {/* Progress Bar */}
                <GoalProgressBar
                  currentAmount={Number(goal.currentAmount)}
                  targetAmount={Number(goal.targetAmount)}
                  percentComplete={goal.percentComplete}
                />

                {/* Card footer */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-700/40 text-xs">
                  <button
                    onClick={() => {
                      setContribGoalId(goal.id);
                      setContribAmount("");
                    }}
                    className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Savings</span>
                  </button>
                  <Link
                    to={`/goals/${goal.id}`}
                    className="text-slate-400 hover:text-white flex items-center gap-0.5"
                  >
                    <span>View Engine</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Contribution Modal */}
      {contribGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <h3 className="text-base font-bold text-white">Record Goal Contribution</h3>
            <p className="text-xs text-slate-400">
              All contributions are recorded in the immutable contribution ledger and immediately update your progress and timeline metrics.
            </p>

            <form onSubmit={handleQuickContribution} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="100"
                  value={contribAmount}
                  onChange={(e) => setContribAmount(e.target.value)}
                  placeholder="e.g. 25000"
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setContribGoalId(null)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={contribSubmitting}
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shadow-lg shadow-emerald-500/20"
                >
                  {contribSubmitting ? "Recording..." : "Record & Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};