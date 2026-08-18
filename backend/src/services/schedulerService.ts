import cron from "node-cron";
import prisma from "../config/prisma.js";
import { calculateFinancialHealthScore, round2 } from "./calculationEngine.js";

export function initializeScheduler() {
  console.log("⏱️ Initializing FinWise Background Scheduled Jobs...");

  // Daily at 00:00: Check goal progress and notify
  cron.schedule("0 0 * * *", async () => {
    try {
      console.log("Running daily goal progress evaluation...");
      const activeGoals = await prisma.goal.findMany({
        where: { status: "ACTIVE" },
        include: { contributions: true, user: { include: { profile: true } } },
      });

      for (const goal of activeGoals) {
        const currentSaved = goal.contributions.reduce((s, c) => s + Number(c.amount), 0);
        const target = Number(goal.targetAmount);
        const now = new Date();
        const targetDate = new Date(goal.targetDate);
        const diffMonths = Math.max(1, Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44)));
        const requiredMonthly = (target - currentSaved) / diffMonths;

        const income = Number(goal.user.profile?.monthlyIncome ?? 0);
        const expenses = Number(goal.user.profile?.monthlyExpenses ?? 0);
        const surplus = Math.max(0, income - expenses);

        if (surplus < requiredMonthly) {
          // Check if already notified recently
          const existingNotif = await prisma.notification.findFirst({
            where: {
              userId: goal.userId,
              goalId: goal.id,
              type: "GOAL_BEHIND",
              createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            },
          });

          if (!existingNotif) {
            await prisma.notification.create({
              data: {
                userId: goal.userId,
                goalId: goal.id,
                type: "GOAL_BEHIND",
                title: `Action needed for ${goal.name}`,
                message: `You need ₹${round2(requiredMonthly).toLocaleString("en-IN")}/mo to reach your target by ${targetDate.toISOString().split("T")[0]}, which exceeds your monthly surplus of ₹${round2(surplus).toLocaleString("en-IN")}. Consider adjusting your timeline or simulating loan options in the Decision Simulator.`,
              },
            });
          }
        }
      }
    } catch (err) {
      console.error("Error in daily goal check cron:", err);
    }
  });

  // Daily at 01:00: Check profile staleness
  cron.schedule("0 1 * * *", async () => {
    try {
      const profiles = await prisma.financialProfile.findMany({
        where: { updatedAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
      });

      for (const profile of profiles) {
        await prisma.financialPlan.updateMany({
          where: { profileId: profile.id, isStale: false },
          data: { isStale: true },
        });
      }
    } catch (err) {
      console.error("Error in staleness check cron:", err);
    }
  });

  console.log("✅ Scheduled jobs initialized successfully.");
}