import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sliders, CheckCircle2, ArrowLeft, AlertCircle } from "lucide-react";
import { useProfile } from "../../hooks/index";

export const ProfileEdit: React.FC = () => {
  const { profile, updateProfile } = useProfile();
  const navigate = useNavigate();

  const [income, setIncome] = useState(profile?.monthlyIncome ? profile.monthlyIncome.toString() : "150000");
  const [expenses, setExpenses] = useState(profile?.monthlyExpenses ? profile.monthlyExpenses.toString() : "55000");
  const [emergency, setEmergency] = useState(profile?.emergencyFund ? profile.emergencyFund.toString() : "350000");
  const [credit, setCredit] = useState(profile?.creditScore ? profile.creditScore.toString() : "785");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await updateProfile({
        monthlyIncome: parseFloat(income),
        monthlyExpenses: parseFloat(expenses),
        emergencyFund: parseFloat(emergency),
        creditScore: credit ? parseInt(credit, 10) : undefined,
        changeReason: reason || "Manual profile edit",
      });
      navigate("/profile");
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const calculatedSurplus = Math.max(0, parseFloat(income || "0") - parseFloat(expenses || "0"));

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        onClick={() => navigate("/profile")}
        className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Profile</span>
      </button>

      <div className="p-8 rounded-3xl bg-slate-800/60 border border-slate-700/60 shadow-xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Sliders className="w-6 h-6 text-emerald-400" />
            <span>Update Monthly Cash Flow Baseline</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Updating your monthly income or expenses automatically writes a timestamped snapshot to your Financial Profile History.
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Monthly In-Hand Income (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                step="1000"
                value={income}
                onChange={(e) => setIncome(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Monthly Living Expenses (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                step="1000"
                value={expenses}
                onChange={(e) => setExpenses(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-center justify-between text-xs">
            <span className="text-emerald-300 font-medium">Computed Monthly Cash Flow Surplus:</span>
            <span className="text-base font-bold text-emerald-400 font-mono">
              ₹{calculatedSurplus.toLocaleString("en-IN")}/mo
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Emergency Fund Buffer (₹)
              </label>
              <input
                type="number"
                required
                min="0"
                value={emergency}
                onChange={(e) => setEmergency(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Credit Score (Optional)
              </label>
              <input
                type="number"
                min="300"
                max="900"
                value={credit}
                onChange={(e) => setCredit(e.target.value)}
                placeholder="e.g. 785"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Reason for Change (Logged in History)
            </label>
            <input
              type="text"
              placeholder="e.g. Salary increment / Annual rent increase"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{loading ? "Updating Profile..." : "Save Changes & Recompute Health"}</span>
          </button>
        </form>
      </div>
    </div>
  );
};