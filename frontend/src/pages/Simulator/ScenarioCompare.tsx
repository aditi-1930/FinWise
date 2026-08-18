import React, { useState } from "react";
import {
  SlidersHorizontal,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Clock,
  ShieldAlert,
  Percent,
  CheckCircle2,
  HelpCircle,
  PiggyBank,
  Landmark,
} from "lucide-react";
import { useProfile, useGoals, useScenarios } from "../../hooks/index";

export const ScenarioCompare: React.FC = () => {
  const { profile } = useProfile();
  const { goals } = useGoals();
  const simulateMutation = useScenarios();

  const activeGoals = goals.filter((g) => g.status === "ACTIVE");
  const [selectedGoalId, setSelectedGoalId] = useState<number>(activeGoals[0]?.id || 1);

  // Target Amount override or default
  const selectedGoal = goals.find((g) => g.id === selectedGoalId) || goals[0];
  const defaultTarget = selectedGoal ? Number(selectedGoal.targetAmount) : 1200000;
  const defaultSaved = selectedGoal ? Number(selectedGoal.currentAmount) : 250000;

  const monthlySurplus = Math.max(
    0,
    Number(profile?.monthlyIncome ?? 150000) - Number(profile?.monthlyExpenses ?? 55000)
  );

  // Interactive controls state
  const [targetAmount, setTargetAmount] = useState<number>(defaultTarget);
  const [availableFunds, setAvailableFunds] = useState<number>(defaultSaved);
  const [waitMonths, setWaitMonths] = useState<number>(6);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(monthlySurplus > 0 ? monthlySurplus : 50000);
  const [returnRate, setReturnRate] = useState<number>(8.0);
  const [loanInterestRate, setLoanInterestRate] = useState<number>(9.5);
  const [loanTenureMonths, setLoanTenureMonths] = useState<number>(36);

  // Calculation Results
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const payload = [
        {
          name: "Buy Now (Instant Loan)",
          waitMonths: 0,
          loanInterestRate,
          loanTenureMonths,
          monthlyContribution: 0,
        },
        {
          name: `Wait ${waitMonths} Months (Save via SIP)`,
          waitMonths,
          loanInterestRate,
          loanTenureMonths,
          assumedReturnRate: returnRate,
          returnAssumptionType: waitMonths < 12 && returnRate > 0 ? "MARKET_LINKED" : "GUARANTEED",
          monthlyContribution,
        },
      ];

      const res = await simulateMutation.mutateAsync({
        goalId: selectedGoal?.id || 1,
        scenarios: payload,
      });

      setSimulationResult(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Run on first load or when user clicks Simulate
  React.useEffect(() => {
    if (selectedGoal) {
      runSimulation();
    }
  }, [selectedGoalId]);

  const buyNow = simulationResult?.scenarios?.find((s: any) => s.monthsToGoal === 0);
  const waitLater = simulationResult?.scenarios?.find((s: any) => s.monthsToGoal > 0);
  const comparison = simulationResult?.comparison;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <SlidersHorizontal className="w-6 h-6 text-emerald-400" />
              <span>Decision Simulator — "Buy Now vs Wait"</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
              Deterministic Math Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Compare borrowing immediately vs saving in compounding SIP instruments to reduce loan principal and save interest.
          </p>
        </div>

        {activeGoals.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Select Goal:</span>
            <select
              value={selectedGoalId}
              onChange={(e) => {
                const id = parseInt(e.target.value, 10);
                setSelectedGoalId(id);
                const g = goals.find((item) => item.id === id);
                if (g) {
                  setTargetAmount(Number(g.targetAmount));
                  setAvailableFunds(Number(g.currentAmount));
                }
              }}
              className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
            >
              {activeGoals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} (₹{Number(g.targetAmount).toLocaleString("en-IN")})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Simulator Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Sliders */}
        <div className="p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60 shadow-xl space-y-6">
          <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-emerald-400" />
            <span>Simulation Parameters</span>
          </h3>

          {/* Wait Period Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300">Wait Period</span>
              <span className="font-mono font-bold text-emerald-400">{waitMonths} Months</span>
            </div>
            <input
              type="range"
              min="1"
              max="24"
              step="1"
              value={waitMonths}
              onChange={(e) => setWaitMonths(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>1 Month</span>
              <span>12 Months</span>
              <span>24 Months</span>
            </div>
          </div>

          {/* Monthly Savings Contribution */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300">Monthly Savings Deposit</span>
              <span className="font-mono font-bold text-teal-400">₹{monthlyContribution.toLocaleString("en-IN")}/mo</span>
            </div>
            <input
              type="range"
              min="5000"
              max={Math.max(100000, monthlySurplus * 1.5)}
              step="2500"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-500"
            />
            <span className="text-[10px] text-slate-400 block">
              Profile Monthly Surplus: ₹{monthlySurplus.toLocaleString("en-IN")}
            </span>
          </div>

          {/* Assumed SIP Return */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300">Expected SIP Return Rate</span>
              <span className="font-mono font-bold text-emerald-400">{returnRate}% p.a.</span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="0.5"
              value={returnRate}
              onChange={(e) => setReturnRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0% (Cash)</span>
              <span>7% (FD/Debt)</span>
              <span>12%+ (Equity)</span>
            </div>
          </div>

          {/* Loan Interest Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300">Loan Interest Rate</span>
              <span className="font-mono font-bold text-rose-400">{loanInterestRate}% p.a.</span>
            </div>
            <input
              type="range"
              min="7.5"
              max="16.0"
              step="0.25"
              value={loanInterestRate}
              onChange={(e) => setLoanInterestRate(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-rose-500"
            />
          </div>

          {/* Loan Tenure */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-300">Preferred Loan Tenure</span>
              <span className="font-mono font-bold text-white">{loanTenureMonths} Months ({loanTenureMonths / 12} yrs)</span>
            </div>
            <input
              type="range"
              min="12"
              max="84"
              step="6"
              value={loanTenureMonths}
              onChange={(e) => setLoanTenureMonths(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>

          <button
            onClick={runSimulation}
            disabled={loading}
            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Sparkles className="w-4 h-4" />
            <span>{loading ? "Calculating..." : "Recompute Scenarios"}</span>
          </button>
        </div>

        {/* Right 2 Columns: Side-by-Side Comparison */}
        <div className="lg:col-span-2 space-y-6">
          {/* Comparison Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Scenario A: Buy Now */}
            <div className="p-6 rounded-3xl bg-slate-800/40 border border-slate-700/60 shadow-xl space-y-5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-slate-700 text-slate-300">
                    Option A
                  </span>
                  <span className="text-xs font-mono text-slate-400">Immediate Purchase</span>
                </div>
                <h4 className="text-lg font-bold text-white">Buy Now with Loan</h4>
              </div>

              <div className="space-y-3 text-xs divide-y divide-slate-700/50">
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Down Payment:</span>
                  <span className="font-mono font-bold text-white">₹{Number(buyNow?.initialAmount ?? availableFunds).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Loan Principal Required:</span>
                  <span className="font-mono font-bold text-rose-400">₹{Number(buyNow?.loanAmount ?? 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Monthly EMI ({loanTenureMonths}m):</span>
                  <span className="font-mono font-bold text-white text-sm">₹{Number(buyNow?.emi ?? 0).toLocaleString("en-IN")}/mo</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Total Interest to Bank:</span>
                  <span className="font-mono font-bold text-rose-400">₹{Number(buyNow?.totalInterest ?? 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-2 bg-slate-900/60 p-2.5 rounded-xl">
                  <span className="font-bold text-slate-200">Total Net Outlay:</span>
                  <span className="font-mono font-bold text-white text-base">₹{Number(buyNow?.totalCost ?? 0).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            {/* Scenario B: Wait Later */}
            <div className="p-6 rounded-3xl bg-emerald-950/20 border border-emerald-500/40 shadow-xl space-y-5 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute right-0 top-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/20 text-emerald-300">
                    Option B (Optimized)
                  </span>
                  <span className="text-xs font-mono text-emerald-400">Wait {waitMonths} Months</span>
                </div>
                <h4 className="text-lg font-bold text-white">Save via SIP & Buy Later</h4>
              </div>

              <div className="space-y-3 text-xs divide-y divide-slate-700/50">
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Future Down Payment:</span>
                  <span className="font-mono font-bold text-emerald-400">₹{Number(waitLater?.projectedValue ?? 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Investment Growth / Gain:</span>
                  <span className="font-mono font-bold text-emerald-400">+₹{Number(waitLater?.investmentGain ?? 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Reduced Loan Principal:</span>
                  <span className="font-mono font-bold text-white">₹{Number(waitLater?.loanAmount ?? 0).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-slate-400">Lower Monthly EMI:</span>
                  <span className="font-mono font-bold text-emerald-400 text-sm">₹{Number(waitLater?.emi ?? 0).toLocaleString("en-IN")}/mo</span>
                </div>
                <div className="flex justify-between pt-2 bg-emerald-900/40 p-2.5 rounded-xl border border-emerald-500/30">
                  <span className="font-bold text-emerald-200">Total Net Outlay:</span>
                  <span className="font-mono font-bold text-emerald-300 text-base">₹{Number(waitLater?.totalCost ?? 0).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Verdict Banner */}
          {comparison && (
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-teal-950/30 to-slate-900 border border-emerald-500/40 shadow-2xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <TrendingDown className="w-5 h-5" />
                <span>Deterministic Tradeoff Verdict</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                {comparison.tradeoffSummary}
              </p>
              {comparison.disclaimer && (
                <div className="flex items-start gap-2 text-[11px] text-amber-300/90 pt-2 border-t border-slate-700/50">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{comparison.disclaimer}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};