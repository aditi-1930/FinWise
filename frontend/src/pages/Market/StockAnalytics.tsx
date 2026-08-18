import React, { useState } from "react";
import {
  LineChart as LineChartIcon,
  TrendingUp,
  Activity,
  ShieldAlert,
  Percent,
  Calendar,
  Layers,
} from "lucide-react";
import { useMarket } from "../../hooks/index";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export const StockAnalytics: React.FC = () => {
  const [selectedSymbol, setSelectedSymbol] = useState("NIFTY50");
  const [range, setRange] = useState("5Y");

  const { symbols, history, analytics, isLoading } = useMarket(selectedSymbol, range);

  const chartData = history.map((h) => ({
    date: h.date,
    closePrice: h.closePrice,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <LineChartIcon className="w-6 h-6 text-emerald-400" />
              <span>Index & Market Analytics Engine</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
              Descriptive Statistics
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Server-side statistical analytics on benchmark indices and large-cap equities. Never produces buy/sell advice.
          </p>
        </div>

        {/* Symbol Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Tracked Asset:</span>
          <select
            value={selectedSymbol}
            onChange={(e) => setSelectedSymbol(e.target.value)}
            className="px-3.5 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
          >
            {symbols.map((s) => (
              <option key={s.symbol} value={s.symbol}>
                {s.symbol} — {s.companyName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Analytics KPI Metrics */}
      {analytics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
            <span className="text-xs text-slate-400 font-medium">Latest Closing Level</span>
            <div className="text-2xl font-bold text-white mt-1 font-mono">
              ₹{analytics.currentPrice.toLocaleString("en-IN")}
            </div>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">{analytics.symbol}</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
            <span className="text-xs text-slate-400 font-medium">Annualized Volatility (σ)</span>
            <div className="text-2xl font-bold text-teal-400 mt-1 font-mono">
              {analytics.volatilityPct}%
            </div>
            <span className="text-[10px] text-teal-300/80 font-mono mt-0.5 block">252-day annualized</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
            <span className="text-xs text-slate-400 font-medium">Maximum Drawdown</span>
            <div className="text-2xl font-bold text-rose-400 mt-1 font-mono">
              -{analytics.maxDrawdownPct}%
            </div>
            <span className="text-[10px] text-rose-300/80 font-mono mt-0.5 block">Peak to trough decline</span>
          </div>

          <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow">
            <span className="text-xs text-slate-400 font-medium">50-Day Moving Average</span>
            <div className="text-2xl font-bold text-emerald-400 mt-1 font-mono">
              ₹{analytics.movingAverage50 ? analytics.movingAverage50.toLocaleString("en-IN") : "N/A"}
            </div>
            <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">Simple Moving Avg (SMA)</span>
          </div>
        </div>
      )}

      {/* Historical Price Chart */}
      <div className="p-6 rounded-3xl bg-slate-800/50 border border-slate-700/60 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base text-slate-200">
              {analytics?.companyName || selectedSymbol} Price Series
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {chartData.length} Trading Days
          </span>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="marketGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "0.75rem" }}
                formatter={(val: any) => [`₹${Number(val).toLocaleString("en-IN")}`, "Close Price"]}
              />
              <Area type="monotone" dataKey="closePrice" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#marketGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Regulatory Disclaimer Banner */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-start gap-3 text-xs text-slate-400">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Transparency Disclosure:</strong> {analytics?.disclaimer || "Historical metrics and price analytics are computed strictly for descriptive statistical reference. FinWise does NOT provide buy, sell, or hold recommendations."}
        </p>
      </div>
    </div>
  );
};