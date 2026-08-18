import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Target, PlusCircle, ChevronRight, CheckCircle2, SlidersHorizontal, Calendar, Trash2 } from "lucide-react";
import { useGoals } from "../../hooks/index";
import { GoalProgressBar } from "../../components/common/GoalProgressBar";

export const GoalList: React.FC = () => {
  const { goals, deleteGoal, isLoading } = useGoals();
  const [filter, setFilter] = useState<"ALL" | "ACTIVE" | "ACHIEVED">("ALL");

  const filteredGoals = goals.filter((g) => {
    if (filter === "ACTIVE") return g.status === "ACTIVE";
    if (filter === "ACHIEVED") return g.status === "ACHIEVED";
    return true;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Target className="w-6 h-6 text-emerald-400" />
            <span>Financial Goals & Milestones</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track capital accumulation targets, contribution ledgers, and deterministic achievement forecasts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-800/80 p-1 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={() => setFilter("ALL")}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                filter === "ALL" ? "bg-slate-700 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              All ({goals.length})
            </button>
            <button
              onClick={() => setFilter("ACTIVE")}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                filter === "ACTIVE" ? "bg-emerald-500/20 text-emerald-300 font-semibold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Active
            </button>
            <button
              onClick={() => setFilter("ACHIEVED")}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                filter === "ACHIEVED" ? "bg-teal-500/20 text-teal-300 font-semibold" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Achieved
            </button>
          </div>

          <Link
            to="/goals/create"
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Goal</span>
          </Link>
        </div>
      </div>

      {filteredGoals.length === 0 ? (
        <div className="p-12 text-center bg-slate-800/40 rounded-3xl border border-slate-800 space-y-4">
          <Target className="w-12 h-12 text-slate-600 mx-auto" />
          <div className="space-y-1">
            <h3 className="text-base font-bold text-white">No goals found</h3>
            <p className="text-xs text-slate-400">
              Create a new financial goal to begin running SIP savings and loan tradeoff projections.
            </p>
          </div>
          <Link
            to="/goals/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create Goal</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGoals.map((goal) => (
            <div
              key={goal.id}
              className={`p-6 rounded-3xl bg-slate-800/50 border ${
                goal.status === "ACHIEVED" ? "border-teal-500/40 bg-teal-950/10" : "border-slate-700/60"
              } hover:border-slate-600 transition shadow-xl flex flex-col justify-between space-y-5`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                    {goal.goalType}
                  </span>
                  {goal.status === "ACHIEVED" ? (
                    <span className="flex items-center gap-1 text-[10px] font-bold text-teal-400 bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">
                      <CheckCircle2 className="w-3 h-3" />
                      Achieved
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(goal.targetDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-lg text-white">{goal.name}</h3>
              </div>

              <GoalProgressBar
                currentAmount={Number(goal.currentAmount)}
                targetAmount={Number(goal.targetAmount)}
                percentComplete={goal.percentComplete}
              />

              <div className="pt-3 flex items-center justify-between border-t border-slate-700/40 text-xs">
                <button
                  onClick={() => deleteGoal(goal.id)}
                  className="text-slate-500 hover:text-rose-400 transition"
                  title="Delete Goal"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2">
                  <Link
                    to={`/simulator`}
                    className="px-2.5 py-1 rounded-lg bg-slate-700/60 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold flex items-center gap-1"
                  >
                    <SlidersHorizontal className="w-3 h-3" />
                    <span>Simulate</span>
                  </Link>
                  <Link
                    to={`/goals/${goal.id}`}
                    className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-bold flex items-center gap-0.5 transition"
                  >
                    <span>Details</span>
                    <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};