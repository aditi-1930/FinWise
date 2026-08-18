import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Target,
  ArrowLeft,
  Check,
  Sparkles,
  Car,
  GraduationCap,
  Home,
  Plane,
  Heart,
  Briefcase,
  TrendingUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useProfile, useGoals } from "../../hooks/index";

export const GoalCreate: React.FC = () => {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const { createGoal } = useGoals();

  const [step, setStep] = useState<1 | 2>(1);
  const [goalType, setGoalType] = useState<
    "VEHICLE" | "EDUCATION" | "HOUSE" | "TRAVEL" | "MARRIAGE" | "RETIREMENT" | "INVESTMENT" | "OTHER"
  >("VEHICLE");
  const [goalName, setGoalName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH">("HIGH");

  // Type-specific field state
  // VEHICLE
  const [vehiclePrice, setVehiclePrice] = useState("");
  const [vehicleDownPayment, setVehicleDownPayment] = useState("");
  const [purchaseTimeline, setPurchaseTimeline] = useState("1Y");

  // EDUCATION
  const [courseFee, setCourseFee] = useState("");
  const [country, setCountry] = useState("India");
  const [college, setCollege] = useState("");
  const [courseDuration, setCourseDuration] = useState("12");
  const [loanRequired, setLoanRequired] = useState(false);

  // HOUSE
  const [propertyPrice, setPropertyPrice] = useState("");
  const [houseDownPayment, setHouseDownPayment] = useState("");
  const [location, setLocation] = useState("");

  // TRAVEL
  const [destination, setDestination] = useState("");
  const [travelDate, setTravelDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthlyIncome = Number(profile?.monthlyIncome ?? 0);
  const monthlyExpenses = Number(profile?.monthlyExpenses ?? 0);
  const monthlySurplus = Math.max(0, monthlyIncome - monthlyExpenses);

  const goalTypes = [
    { type: "VEHICLE", label: "Vehicle / Car / EV", icon: Car, desc: "Down payments & EMI optimization" },
    { type: "EDUCATION", label: "Higher Education", icon: GraduationCap, desc: "College tuition & living costs" },
    { type: "HOUSE", label: "Home / Real Estate", icon: Home, desc: "Down payment & mortgage planning" },
    { type: "TRAVEL", label: "Travel & Vacations", icon: Plane, desc: "Holiday & international trip funds" },
    { type: "MARRIAGE", label: "Wedding / Life Event", icon: Heart, desc: "Celebration expense targets" },
    { type: "RETIREMENT", label: "Retirement Corpus", icon: Briefcase, desc: "Long term nest egg accumulation" },
    { type: "INVESTMENT", label: "Wealth Accumulation", icon: TrendingUp, desc: "Target portfolio milestones" },
  ];

  const handleTypeSelect = (t: any) => {
    setGoalType(t);
    if (!goalName) {
      if (t === "VEHICLE") setGoalName("Buy New Car / EV");
      else if (t === "EDUCATION") setGoalName("Master's / Executive MBA");
      else if (t === "HOUSE") setGoalName("Home Down Payment");
      else if (t === "TRAVEL") setGoalName("Dream Vacation");
      else setGoalName(`${t.charAt(0) + t.slice(1).toLowerCase()} Goal`);
    }
  };

  const handleNext = () => {
    if (!goalName) {
      setError("Please specify a goal name.");
      return;
    }
    setError(null);
    setStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    let details: any = {};
    let finalTarget = parseFloat(targetAmount);

    if (goalType === "VEHICLE") {
      const price = parseFloat(vehiclePrice || targetAmount || "0");
      const dp = parseFloat(vehicleDownPayment || "0");
      finalTarget = price;
      details = { vehiclePrice: price, downPayment: dp, purchaseTimeline };
    } else if (goalType === "EDUCATION") {
      const fee = parseFloat(courseFee || targetAmount || "0");
      finalTarget = fee;
      details = { courseFee: fee, country, college, courseDurationMonths: parseInt(courseDuration, 10), loanRequired };
    } else if (goalType === "HOUSE") {
      const propPrice = parseFloat(propertyPrice || targetAmount || "0");
      const dp = parseFloat(houseDownPayment || "0");
      finalTarget = propPrice;
      details = { propertyPrice: propPrice, downPayment: dp, location };
    } else if (goalType === "TRAVEL") {
      const cost = parseFloat(targetAmount || "0");
      details = { destination, estimatedCost: cost, travelDate: travelDate || targetDate };
    }

    if (!finalTarget || finalTarget <= 0) {
      setError("Please provide a valid target amount.");
      setLoading(false);
      return;
    }

    // Default target date if not selected (1 year from now)
    const finalDate = targetDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    try {
      const res = await createGoal({
        goalType,
        name: goalName,
        targetAmount: finalTarget,
        targetDate: finalDate,
        priority,
        goalDetails: details,
      });
      navigate(`/goals/${res.goal.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create goal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        onClick={() => navigate("/goals")}
        className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Goals</span>
      </button>

      {/* Step Wizard Container */}
      <div className="p-8 rounded-3xl bg-slate-800/60 border border-slate-700/60 shadow-2xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Target className="w-6 h-6 text-emerald-400" />
            <span>Create Financial Goal</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Step {step} of 2 — Step wizard tailored exclusively to your goal category.
          </p>
        </div>

        {/* Profile Confirmation Card (Strict UX Rule from §7) */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Verified Monthly Cash Flow (From Profile)
            </span>
            <Link to="/profile/edit" className="text-[11px] text-emerald-400 hover:underline">
              Edit in Profile
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="p-2 rounded-xl bg-slate-800/50">
              <span className="text-[10px] text-slate-400 block">Monthly Income</span>
              <span className="text-xs font-bold text-white">₹{monthlyIncome.toLocaleString("en-IN")}</span>
            </div>
            <div className="p-2 rounded-xl bg-slate-800/50">
              <span className="text-[10px] text-slate-400 block">Monthly Expenses</span>
              <span className="text-xs font-bold text-slate-200">₹{monthlyExpenses.toLocaleString("en-IN")}</span>
            </div>
            <div className="p-2 rounded-xl bg-emerald-950/30 border border-emerald-500/20">
              <span className="text-[10px] text-emerald-300 block font-semibold">Available Surplus</span>
              <span className="text-xs font-bold text-emerald-400">₹{monthlySurplus.toLocaleString("en-IN")}/mo</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Select Goal Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {goalTypes.map((gt) => {
                  const Icon = gt.icon;
                  const isSelected = goalType === gt.type;
                  return (
                    <div
                      key={gt.type}
                      onClick={() => handleTypeSelect(gt.type)}
                      className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-start gap-3 ${
                        isSelected
                          ? "bg-emerald-500/15 border-emerald-500/50 text-white shadow-md shadow-emerald-500/10"
                          : "bg-slate-900/50 border-slate-700/50 text-slate-300 hover:border-slate-600"
                      }`}
                    >
                      <div
                        className={`p-2 rounded-xl shrink-0 ${
                          isSelected ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-400"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-xs font-bold block">{gt.label}</span>
                        <span className="text-[10px] text-slate-400 leading-tight block">{gt.desc}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Goal Name</label>
              <input
                type="text"
                required
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="e.g. Tata Curvv EV / ISB Executive MBA"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <span>Continue to Goal Parameters</span>
              <Check className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 2 && (
          <form onSubmit={handleSubmit} className="space-y-5 animate-in fade-in duration-200">
            {/* Render Category Specific Inputs */}
            {goalType === "VEHICLE" && (
              <div className="space-y-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800">
                <span className="text-xs font-bold text-emerald-400 block">🚗 Vehicle Parameters</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">On-Road Vehicle Price (₹)</label>
                    <input
                      type="number"
                      required
                      min="10000"
                      placeholder="e.g. 1200000"
                      value={vehiclePrice}
                      onChange={(e) => {
                        setVehiclePrice(e.target.value);
                        setTargetAmount(e.target.value);
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Down Payment Planned (₹)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="e.g. 200000"
                      value={vehicleDownPayment}
                      onChange={(e) => setVehicleDownPayment(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Purchase Timeline Horizon</label>
                  <select
                    value={purchaseTimeline}
                    onChange={(e) => setPurchaseTimeline(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="IMMEDIATE">Immediate (Buy Now with Loan)</option>
                    <option value="6M">Wait 6 Months (Save & Reduce Loan)</option>
                    <option value="1Y">1 Year Horizon</option>
                    <option value="1-3Y">1 - 3 Years</option>
                  </select>
                </div>
              </div>
            )}

            {goalType === "EDUCATION" && (
              <div className="space-y-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800">
                <span className="text-xs font-bold text-emerald-400 block">🎓 Education Details</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Total Course Fee (₹)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 800000"
                      value={courseFee}
                      onChange={(e) => {
                        setCourseFee(e.target.value);
                        setTargetAmount(e.target.value);
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">College / Institution</label>
                    <input
                      type="text"
                      placeholder="e.g. ISB Hyderabad / IIMB"
                      value={college}
                      onChange={(e) => setCollege(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {goalType === "HOUSE" && (
              <div className="space-y-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800">
                <span className="text-xs font-bold text-emerald-400 block">🏠 Property Parameters</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Estimated Property Price (₹)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 7500000"
                      value={propertyPrice}
                      onChange={(e) => {
                        setPropertyPrice(e.target.value);
                        setTargetAmount(e.target.value);
                      }}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Down Payment Required (₹)</label>
                    <input
                      type="number"
                      placeholder="e.g. 1500000"
                      value={houseDownPayment}
                      onChange={(e) => setHouseDownPayment(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {goalType === "TRAVEL" && (
              <div className="space-y-4 p-4 rounded-2xl bg-slate-900/40 border border-slate-800">
                <span className="text-xs font-bold text-emerald-400 block">✈️ Trip Parameters</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Destination</label>
                    <input
                      type="text"
                      placeholder="e.g. Switzerland & France"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-300 mb-1">Estimated Budget (₹)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 300000"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* General Target & Horizon Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Target Date</label>
                <input
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                >
                  <option value="HIGH">High Priority</option>
                  <option value="MEDIUM">Medium Priority</option>
                  <option value="LOW">Low Priority</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-2 py-3 px-6 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? "Generating Goal..." : "Initialize Goal & Run Projections"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};