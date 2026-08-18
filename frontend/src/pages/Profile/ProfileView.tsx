import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Wallet,
  Building,
  CreditCard,
  Shield,
  Plus,
  Trash2,
  TrendingUp,
  Sliders,
  Sparkles,
  HelpCircle,
  Clock,
  CheckCircle2,
  FileSpreadsheet,
} from "lucide-react";
import { useProfile } from "../../hooks/index";
import { RiskProfileBadge } from "../../components/common/RiskProfileBadge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export const ProfileView: React.FC = () => {
  const {
    profile,
    healthAnalysis,
    addAsset,
    deleteAsset,
    addLiability,
    deleteLiability,
    addInsurance,
    deleteInsurance,
    submitRiskAssessment,
  } = useProfile();

  const [showAddAsset, setShowAddAsset] = useState(false);
  const [showAddLiability, setShowAddLiability] = useState(false);
  const [showRiskModal, setShowRiskModal] = useState(false);

  const [assetName, setAssetName] = useState("");
  const [assetType, setAssetType] = useState<any>("MUTUAL_FUND");
  const [assetValue, setAssetValue] = useState("");
  const [assetInst, setAssetInst] = useState("");

  const [liabName, setLiabName] = useState("");
  const [liabType, setLiabType] = useState<any>("VEHICLE_LOAN");
  const [liabPrincipal, setLiabPrincipal] = useState("");
  const [liabOutstanding, setLiabOutstanding] = useState("");
  const [liabRate, setLiabRate] = useState("");
  const [liabEmi, setLiabEmi] = useState("");
  const [liabMonths, setLiabMonths] = useState("");

  const [riskAnswers, setRiskAnswers] = useState({
    horizon: 2,
    tolerance: 2,
    lossReaction: 2,
    stability: 2,
  });

  const handleCreateAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName || !assetValue) return;
    await addAsset({
      name: assetName,
      assetType,
      currentValue: parseFloat(assetValue),
      institution: assetInst || undefined,
    });
    setAssetName("");
    setAssetValue("");
    setAssetInst("");
    setShowAddAsset(false);
  };

  const handleCreateLiability = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!liabName || !liabOutstanding) return;
    await addLiability({
      name: liabName,
      liabilityType: liabType,
      principalAmount: parseFloat(liabPrincipal || liabOutstanding),
      outstandingAmount: parseFloat(liabOutstanding),
      interestRate: parseFloat(liabRate || "10"),
      monthlyEmi: parseFloat(liabEmi || "0"),
      remainingMonths: parseInt(liabMonths || "24", 10),
      startDate: new Date().toISOString(),
      status: "ACTIVE",
    });
    setLiabName("");
    setLiabPrincipal("");
    setLiabOutstanding("");
    setLiabRate("");
    setLiabEmi("");
    setLiabMonths("");
    setShowAddLiability(false);
  };

  const handleRiskSubmit = async () => {
    await submitRiskAssessment(riskAnswers);
    setShowRiskModal(false);
  };

  const historyData = [
    { month: "6M Ago", assets: 950000, liabilities: 450000, netWorth: 500000 },
    { month: "3M Ago", assets: 1120000, liabilities: 390000, netWorth: 730000 },
    { month: "Current", assets: profile?.totalAssets ?? 1300000, liabilities: profile?.totalLiabilities ?? 320000, netWorth: profile?.netWorth ?? 980000 },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Financial Profile & Balance Sheet</h1>
            <RiskProfileBadge category={profile?.riskProfile?.category} score={profile?.riskProfile?.score} />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete inventory of your monthly cash flow, asset portfolio, liabilities, and insurance coverage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowRiskModal(true)}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/30 rounded-xl text-xs font-semibold transition flex items-center gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Retake Risk Assessment</span>
          </button>
          <Link
            to="/profile/edit"
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Edit Monthly Flow</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
          <span className="text-xs text-slate-400 font-medium">Monthly Income</span>
          <div className="text-xl font-bold text-white mt-1">
            ₹{Number(profile?.monthlyIncome ?? 0).toLocaleString("en-IN")}
          </div>
          <span className="text-[10px] text-emerald-400 font-mono mt-0.5 block">
            Annual: ₹{Number(profile?.annualIncome ?? 0).toLocaleString("en-IN")}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
          <span className="text-xs text-slate-400 font-medium">Monthly Expenses</span>
          <div className="text-xl font-bold text-slate-200 mt-1">
            ₹{Number(profile?.monthlyExpenses ?? 0).toLocaleString("en-IN")}
          </div>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
            Monthly Surplus: ₹{Math.max(0, Number(profile?.monthlyIncome ?? 0) - Number(profile?.monthlyExpenses ?? 0)).toLocaleString("en-IN")}
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
          <span className="text-xs text-slate-400 font-medium">Emergency Fund Buffer</span>
          <div className="text-xl font-bold text-teal-400 mt-1">
            ₹{Number(profile?.emergencyFund ?? 0).toLocaleString("en-IN")}
          </div>
          <span className="text-[10px] text-teal-300/80 font-mono mt-0.5 block">
            ~{healthAnalysis?.metrics.emergencyFundMonths ?? 0} Months Coverage
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
          <span className="text-xs text-slate-400 font-medium">Calculated Net Worth</span>
          <div className="text-xl font-bold text-emerald-400 mt-1">
            ₹{Number(profile?.netWorth ?? 0).toLocaleString("en-IN")}
          </div>
          <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
            Assets minus Liabilities
          </span>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-200">Net Worth Trajectory</h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">Profile Snapshot History</span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="netWorthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem" }}
                formatter={(val: any) => [`₹${Number(val).toLocaleString("en-IN")}`, ""]}
              />
              <Area type="monotone" dataKey="netWorth" name="Net Worth" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#netWorthGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-base text-slate-200">Asset Portfolio</h3>
            </div>
            <button
              onClick={() => setShowAddAsset(true)}
              className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs font-semibold transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Asset</span>
            </button>
          </div>

          <div className="divide-y divide-slate-700/50">
            {profile?.assets?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No assets recorded yet.</p>
            ) : (
              profile?.assets?.map((a) => (
                <div key={a.id} className="py-3 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200">{a.name}</span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                      <span className="px-1.5 py-0.2 rounded bg-slate-700/50">{a.assetType}</span>
                      {a.institution && <span>• {a.institution}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-emerald-400 font-mono">
                      ₹{Number(a.currentValue).toLocaleString("en-IN")}
                    </span>
                    <button
                      onClick={() => deleteAsset(a.id)}
                      className="text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-rose-400" />
              <h3 className="font-bold text-base text-slate-200">Liabilities & Loans</h3>
            </div>
            <button
              onClick={() => setShowAddLiability(true)}
              className="px-2.5 py-1 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 rounded-lg text-xs font-semibold transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Debt</span>
            </button>
          </div>

          <div className="divide-y divide-slate-700/50">
            {profile?.liabilities?.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No active liabilities recorded.</p>
            ) : (
              profile?.liabilities?.map((l) => (
                <div key={l.id} className="py-3 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-slate-200">{l.name}</span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                      <span className="px-1.5 py-0.2 rounded bg-slate-700/50">{l.liabilityType}</span>
                      <span>• EMI: ₹{Number(l.monthlyEmi).toLocaleString("en-IN")}/mo</span>
                      <span>• {l.remainingMonths} mos left</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-rose-400 font-mono">
                      ₹{Number(l.outstandingAmount).toLocaleString("en-IN")}
                    </span>
                    <button
                      onClick={() => deleteLiability(l.id)}
                      className="text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-teal-400" />
            <h3 className="font-bold text-base text-slate-200">Active Insurance Policies</h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {profile?.insurancePolicies?.map((ins) => (
            <div key={ins.id} className="p-4 bg-slate-900/60 border border-slate-700/60 rounded-2xl flex items-start justify-between">
              <div className="space-y-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-teal-500/15 text-teal-400">
                  {ins.policyType}
                </span>
                <h4 className="text-sm font-bold text-slate-100">{ins.policyName}</h4>
                <p className="text-xs text-slate-400">Provider: {ins.provider}</p>
                <div className="text-xs text-slate-300 pt-1 font-mono">
                  Coverage: <strong className="text-emerald-400">₹{Number(ins.coverageAmount).toLocaleString("en-IN")}</strong>
                  <span className="text-slate-400 ml-2">Premium: ₹{Number(ins.premiumAmount).toLocaleString("en-IN")}/{ins.premiumFrequency.toLowerCase()}</span>
                </div>
              </div>
              <button
                onClick={() => deleteInsurance(ins.id)}
                className="text-slate-500 hover:text-rose-400 transition p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {showAddAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Add Asset</h3>
            <form onSubmit={handleCreateAsset} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Asset Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Parag Parikh Flexi Cap Fund"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Asset Type</label>
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value="MUTUAL_FUND">Mutual Fund</option>
                  <option value="FD">Fixed Deposit (FD)</option>
                  <option value="SAVINGS">Savings Account</option>
                  <option value="STOCK">Direct Stocks</option>
                  <option value="GOLD">Gold (SGB / Digital)</option>
                  <option value="PPF">PPF</option>
                  <option value="NPS">NPS</option>
                  <option value="PROPERTY">Property</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Current Value (₹)</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="e.g. 250000"
                  value={assetValue}
                  onChange={(e) => setAssetValue(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddAsset(false)}
                  className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-500 text-slate-950 font-bold rounded-xl"
                >
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddLiability && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Add Liability / Loan</h3>
            <form onSubmit={handleCreateLiability} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 mb-1">Loan / Liability Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SBI Home Loan"
                  value={liabName}
                  onChange={(e) => setLiabName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1">Liability Type</label>
                <select
                  value={liabType}
                  onChange={(e) => setLiabType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value="HOME_LOAN">Home Loan</option>
                  <option value="VEHICLE_LOAN">Car / Vehicle Loan</option>
                  <option value="EDUCATION_LOAN">Education Loan</option>
                  <option value="PERSONAL_LOAN">Personal Loan</option>
                  <option value="CREDIT_CARD">Credit Card</option>
                  <option value="OTHER">Other Debt</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">Outstanding (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 500000"
                    value={liabOutstanding}
                    onChange={(e) => setLiabOutstanding(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Monthly EMI (₹)</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 15000"
                    value={liabEmi}
                    onChange={(e) => setLiabEmi(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-300 mb-1">Interest Rate (%)</label>
                  <input
                    type="number"
                    step="0.05"
                    placeholder="e.g. 9.5"
                    value={liabRate}
                    onChange={(e) => setLiabRate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1">Months Left</label>
                  <input
                    type="number"
                    placeholder="e.g. 36"
                    value={liabMonths}
                    onChange={(e) => setLiabMonths(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddLiability(false)}
                  className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-rose-500 text-white font-bold rounded-xl"
                >
                  Save Debt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRiskModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5 my-8">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <span>Deterministic Risk Profile Rubric</span>
              </h3>
              <p className="text-xs text-slate-400">
                Answer these 4 questions to evaluate your risk appetite using our standardized scoring rubric.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-200 mb-1">
                  1. Typical investment horizon for major wealth accumulation?
                </label>
                <select
                  value={riskAnswers.horizon}
                  onChange={(e) => setRiskAnswers({ ...riskAnswers, horizon: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value={0}>Less than 1 year (Ultra short-term)</option>
                  <option value={1}>1 to 3 years (Short term)</option>
                  <option value={2}>3 to 5 years (Medium term)</option>
                  <option value={3}>5 to 10 years (Long term)</option>
                  <option value={4}>More than 10 years (Very long term)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-200 mb-1">
                  2. Tolerance for portfolio volatility?
                </label>
                <select
                  value={riskAnswers.tolerance}
                  onChange={(e) => setRiskAnswers({ ...riskAnswers, tolerance: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value={0}>Cannot tolerate any loss (Guaranteed only)</option>
                  <option value={1}>Low tolerance: Prefer stable, small returns</option>
                  <option value={2}>Balanced: Accept moderate fluctuations</option>
                  <option value={3}>High growth: Comfortable with market swings</option>
                  <option value={4}>Aggressive: Maximize long-term wealth</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-200 mb-1">
                  3. If investments dropped 20% in a correction, you would:
                </label>
                <select
                  value={riskAnswers.lossReaction}
                  onChange={(e) => setRiskAnswers({ ...riskAnswers, lossReaction: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value={0}>Panic and sell everything immediately</option>
                  <option value={1}>Sell part of portfolio into fixed deposits</option>
                  <option value={2}>Hold tight and wait for market recovery</option>
                  <option value={3}>Buy more on dips</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-200 mb-1">
                  4. Stability of primary income stream?
                </label>
                <select
                  value={riskAnswers.stability}
                  onChange={(e) => setRiskAnswers({ ...riskAnswers, stability: parseInt(e.target.value, 10) })}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-white"
                >
                  <option value={0}>Unstable / Early freelance</option>
                  <option value={1}>Variable with commissions</option>
                  <option value={2}>Moderately secure salaried</option>
                  <option value={3}>Highly secure corporate/govt</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowRiskModal(false)}
                className="flex-1 py-2 bg-slate-800 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRiskSubmit}
                className="flex-1 py-2 bg-emerald-500 text-slate-950 text-xs font-bold rounded-xl"
              >
                Evaluate & Save Rubric
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};