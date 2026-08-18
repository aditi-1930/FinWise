import React, { useState } from "react";
import {
  Landmark,
  Shield,
  ExternalLink,
  Sliders,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
} from "lucide-react";
import { useProducts } from "../../hooks/index";

export const LoanCompare: React.FC = () => {
  const [tab, setTab] = useState<"LOANS" | "INSURANCE">("LOANS");

  // Loans Filter State
  const [loanType, setLoanType] = useState<string>("ALL");
  const [loanAmount, setLoanAmount] = useState<number>(800000);
  const [tenureMonths, setTenureMonths] = useState<number>(48);

  // Insurance Filter State
  const [insType, setInsType] = useState<string>("ALL");

  const { loans, insurance, isLoadingLoans, isLoadingInsurance } = useProducts(
    tab === "LOANS" ? loanType : insType,
    loanAmount,
    tenureMonths
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Landmark className="w-6 h-6 text-emerald-400" />
            <span>Verified Financial Product Catalog</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Curated loan and insurance offerings from verified institutions with live calculated quotes and transparent disclosures.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex bg-slate-800 p-1 rounded-2xl border border-slate-700 text-xs shrink-0">
          <button
            onClick={() => setTab("LOANS")}
            className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${
              tab === "LOANS" ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20" : "text-slate-400 hover:text-white"
            }`}
          >
            <Landmark className="w-4 h-4" />
            <span>Loan Comparison</span>
          </button>
          <button
            onClick={() => setTab("INSURANCE")}
            className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-2 ${
              tab === "INSURANCE" ? "bg-teal-500 text-slate-950 shadow-md shadow-teal-500/20" : "text-slate-400 hover:text-white"
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Insurance Policies</span>
          </button>
        </div>
      </div>

      {tab === "LOANS" && (
        <div className="space-y-6">
          {/* Loan Filter Panel */}
          <div className="p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60 shadow-xl space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-300 mr-2">Loan Category:</span>
              {[
                { type: "ALL", label: "All Types" },
                { type: "HOME_LOAN", label: "Home Loans" },
                { type: "EDUCATION_LOAN", label: "Education Loans" },
                { type: "VEHICLE_LOAN", label: "Vehicle Loans" },
                { type: "PERSONAL_LOAN", label: "Personal Loans" },
              ].map((c) => (
                <button
                  key={c.type}
                  onClick={() => setLoanType(c.type)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                    loanType === c.type
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                      : "bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Live Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-700/50">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-medium">Simulated Loan Amount</span>
                  <span className="font-mono font-bold text-emerald-400">₹{loanAmount.toLocaleString("en-IN")}</span>
                </div>
                <input
                  type="range"
                  min="100000"
                  max="10000000"
                  step="50000"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-300 font-medium">Repayment Tenure</span>
                  <span className="font-mono font-bold text-white">{tenureMonths} Months ({tenureMonths / 12} Years)</span>
                </div>
                <input
                  type="range"
                  min="12"
                  max="180"
                  step="12"
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loans.map((product) => (
              <div
                key={product.id}
                className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 hover:border-slate-600 transition shadow-xl space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                      {product.providerName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Verified: {new Date(product.lastUpdatedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg text-white">{product.productName}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{product.description}</p>
                </div>

                {/* Simulated Live Quote Box */}
                {product.simulatedQuote && (
                  <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/70 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Interest Rate Range:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {product.interestRateMin}% - {product.interestRateMax}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Calculated Monthly EMI:</span>
                      <span className="font-mono font-bold text-white text-sm">
                        ₹{product.simulatedQuote.minMonthlyEmi.toLocaleString("en-IN")} - ₹{product.simulatedQuote.maxMonthlyEmi.toLocaleString("en-IN")}/mo
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                      <span>Processing Fee: ₹{product.processingFee.toLocaleString("en-IN")}</span>
                      <span>Max Tenure: {product.maxTenureMonths} mos</span>
                    </div>
                  </div>
                )}

                {/* Pros & Cons */}
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-300">
                    <strong>Pros:</strong> {product.pros}
                  </div>
                  <div className="p-2.5 rounded-xl bg-rose-950/20 border border-rose-500/20 text-rose-300">
                    <strong>Cons:</strong> {product.cons}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-700/50">
                  <span className="text-[10px] text-slate-400 font-mono">
                    Collateral: {product.collateralRequired ? "Required" : "Not Required"}
                  </span>
                  <a
                    href={product.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <span>Official Bank Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "INSURANCE" && (
        <div className="space-y-6">
          {/* Insurance Filter */}
          <div className="flex flex-wrap items-center gap-2 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60">
            <span className="text-xs font-semibold text-slate-300 mr-2">Policy Type:</span>
            {[
              { type: "ALL", label: "All Insurance" },
              { type: "HEALTH_INSURANCE", label: "Health Plans" },
              { type: "LIFE_INSURANCE", label: "Term Life Protection" },
            ].map((c) => (
              <button
                key={c.type}
                onClick={() => setInsType(c.type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  insType === c.type
                    ? "bg-teal-500/20 text-teal-300 border border-teal-500/40"
                    : "bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Insurance Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {insurance.map((product) => (
              <div
                key={product.id}
                className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 hover:border-slate-600 transition shadow-xl space-y-5 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-teal-500/15 text-teal-400 border border-teal-500/20">
                      {product.providerName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Verified: {new Date(product.lastUpdatedAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                    </span>
                  </div>

                  <h3 className="font-bold text-lg text-white">{product.productName}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{product.description}</p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-700/70 space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Sum Assured / Coverage:</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm">
                      ₹{product.coverageAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                  {product.roomRentLimit && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Room Rent Limit:</span>
                      <span className="text-slate-200">{product.roomRentLimit}</span>
                    </div>
                  )}
                  {product.networkHospitals && (
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Network Cashless Hospitals:</span>
                      <span className="font-mono text-teal-300">{product.networkHospitals.toLocaleString("en-IN")}+</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Waiting Period:</span>
                    <span className="text-slate-300">{product.waitingPeriod}</span>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-teal-950/20 border border-teal-500/20 text-teal-300">
                    <strong>Pros:</strong> {product.pros}
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-700/60 text-slate-400">
                    <strong>Cons:</strong> {product.cons}
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-700/50">
                  <span className="text-[10px] text-slate-400 font-mono">
                    Restoration: {product.restorationBenefit ? "Yes (100% Recharge)" : "Not Included"}
                  </span>
                  <a
                    href={product.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-teal-400 hover:text-teal-300 flex items-center gap-1"
                  >
                    <span>Official Insurer Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};