import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";
import {
  Target,
  ArrowLeft,
  PlusCircle,
  SlidersHorizontal,
  Calendar,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Check,
  ShieldCheck,
  FileSpreadsheet,
} from "lucide-react";
import { useGoalDetail, useGoals } from "../../hooks/index";
import { GoalProgressBar } from "../../components/common/GoalProgressBar";

export const GoalDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const goalId = parseInt(id || "0", 10);
  const navigate = useNavigate();
  const { goal, progress, isLoading, refetch } = useGoalDetail(goalId);
  const { addContribution } = useGoals();

  const [showContribModal, setShowContribModal] = useState(false);
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("Monthly SIP Transfer");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (goal?.status === "ACHIEVED" || (progress?.percentComplete && progress.percentComplete >= 100)) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [goal?.status, progress?.percentComplete]);

  if (isLoading || !goal) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const handleAddContribution = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;
    setSubmitting(true);
    try {
      await addContribution({
        goalId,
        data: { amount: parseFloat(amount), source },
      });
      setAmount("");
      setShowContribModal(false);
      refetch();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <button
        onClick={() => navigate("/goals")}
        className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Goals List</span>
      </button>

      {/* Goal Hero Card */}
      <div className="p-8 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                {goal.goalType}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                Target Date: {new Date(goal.targetDate).toLocaleDateString("en-IN", { month: "long", day: "numeric", year: "numeric" })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{goal.name}</h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setShowContribModal(true)}
              className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Record Contribution</span>
            </button>
            <Link
              to="/simulator"
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold rounded-xl text-xs transition border border-teal-500/30 flex items-center gap-1.5"
            >
              <SlidersHorizontal className="w-4 h-4 text-teal-400" />
              <span>Simulate Buy Now vs Wait</span>
            </Link>
          </div>
        </div>

        {/* Progress Bar Component */}
        <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
          <GoalProgressBar
            currentAmount={Number(goal.currentAmount)}
            targetAmount={Number(goal.targetAmount)}
            percentComplete={goal.percentComplete}
          />

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2 border-t border-slate-800 text-center">
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">Accumulated</span>
              <span className="text-sm font-bold text-emerald-400">
                ₹{Number(goal.currentAmount).toLocaleString("en-IN")}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">Target Amount</span>
              <span className="text-sm font-bold text-white">
                ₹{Number(goal.targetAmount).toLocaleString("en-IN")}
              </span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">Remaining Months</span>
              <span className="text-sm font-bold text-slate-200">{progress?.monthsRemaining ?? 12} mos</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block font-mono">Required Monthly SIP</span>
              <span className="text-sm font-bold text-teal-300">
                ₹{Number(progress?.requiredMonthlySavings ?? 0).toLocaleString("en-IN")}/mo
              </span>
            </div>
          </div>
        </div>

        {/* Progress Status Banner */}
        {progress && (
          <div
            className={`p-4 rounded-2xl flex items-center justify-between text-xs border ${
              progress.onTrack
                ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-300"
                : "bg-amber-950/20 border-amber-500/30 text-amber-300"
            }`}
          >
            <div className="flex items-center gap-2">
              {progress.onTrack ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <span>
                {progress.onTrack
                  ? `On Track: Your monthly surplus of ₹${progress.monthlySurplus.toLocaleString("en-IN")} comfortably meets the required ₹${progress.requiredMonthlySavings.toLocaleString("en-IN")}/mo.`
                  : `Timeline Shortfall: Reaching your goal requires ₹${progress.requiredMonthlySavings.toLocaleString("en-IN")}/mo, exceeding your current monthly surplus by ₹${progress.projectedShortfall.toLocaleString("en-IN")}.`}
              </span>
            </div>
            {!progress.onTrack && (
              <Link to="/simulator" className="font-bold underline text-amber-400 shrink-0 ml-2">
                Simulate Loan
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Contributions Ledger & Scenarios Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Ledger */}
        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-200 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span>Immutable Contribution Ledger</span>
            </h3>
            <span className="text-[10px] text-slate-400 font-mono">{goal.contributions?.length ?? 0} entries</span>
          </div>

          <div className="divide-y divide-slate-700/50">
            {goal.contributions?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No contributions logged yet.</p>
            ) : (
              goal.contributions?.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200">{c.source || "Direct Contribution"}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">
                      {new Date(c.contributedAt).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-emerald-400 font-mono">
                    +₹{Number(c.amount).toLocaleString("en-IN")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Scenarios Snapshot */}
        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-200 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-teal-400" />
              <span>Calculated Scenarios</span>
            </h3>
            <Link to="/simulator" className="text-xs text-emerald-400 hover:underline">
              Run New Simulation
            </Link>
          </div>

          <div className="divide-y divide-slate-700/50">
            {goal.scenarios?.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-slate-400">No active scenarios saved for this goal.</p>
                <Link
                  to="/simulator"
                  className="inline-block px-3 py-1.5 bg-slate-700 text-white rounded-lg text-xs font-semibold"
                >
                  Simulate Buy Now vs Wait
                </Link>
              </div>
            ) : (
              goal.scenarios?.map((s) => (
                <div key={s.id} className="py-3 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200">{s.scenarioName}</span>
                    <span className="text-[10px] text-slate-400 font-mono block">
                      Loan: ₹{Number(s.loanAmount).toLocaleString("en-IN")} @ {s.loanInterestRate}% ({s.loanTenureMonths}m)
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-slate-200 font-mono block">
                      EMI: ₹{Number(s.emi).toLocaleString("en-IN")}/mo
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Net Cost: ₹{Number(s.totalCost).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Record Contribution Modal */}
      {showContribModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Record Contribution</h3>
            <p className="text-xs text-slate-400">
              Add funds to {goal.name}. This is logged into the ledger and permanently recalculates progress.
            </p>

            <form onSubmit={handleAddContribution} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="100"
                  placeholder="e.g. 50000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Source / Note</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly SIP transfer / Bonus"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowContribModal(false)}
                  className="flex-1 py-2 bg-slate-800 text-slate-300 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-lg shadow-emerald-500/20"
                >
                  {submitting ? "Saving..." : "Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};