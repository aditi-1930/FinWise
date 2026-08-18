import { Response, NextFunction } from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { AuthenticatedRequest } from "../types/index.js";
import { round2 } from "../services/calculationEngine.js";

const createGoalSchema = z.object({
  goalType: z.enum([
    "VEHICLE", "EDUCATION", "HOUSE", "TRAVEL", "MARRIAGE", "RETIREMENT", "EMERGENCY_FUND", "INVESTMENT", "OTHER"
  ]),
  name: z.string().min(1, "Goal name is required"),
  targetAmount: z.number().positive("Target amount must be greater than 0"),
  targetDate: z.string().or(z.date()),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).optional(),
  goalDetails: z.record(z.any()).optional().nullable(),
});

const updateGoalSchema = createGoalSchema.partial().extend({
  status: z.enum(["ACTIVE", "ACHIEVED", "ABANDONED", "PAUSED"]).optional(),
});

const contributionSchema = z.object({
  amount: z.number().positive("Contribution amount must be positive"),
  source: z.string().optional().default("manual"),
});

export async function getGoals(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);

    const goals = await prisma.goal.findMany({
      where: { userId },
      include: {
        contributions: { orderBy: { contributedAt: "desc" } },
        scenarios: { where: { isStale: false }, orderBy: { calculatedAt: "desc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    const enriched = goals.map((g) => {
      const currentAmount = g.contributions.reduce(
        (sum, c) => sum + Number(c.amount),
        0
      );
      const targetAmount = Number(g.targetAmount);
      const percentComplete = targetAmount > 0 ? Math.min(100, round2((currentAmount / targetAmount) * 100)) : 0;
      return {
        ...g,
        currentAmount: round2(currentAmount),
        percentComplete,
      };
    });

    res.json({ goals: enriched });
  } catch (err) {
    next(err);
  }
}

export async function createGoal(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const data = createGoalSchema.parse(req.body);

    const goal = await prisma.goal.create({
      data: {
        userId,
        goalType: data.goalType,
        name: data.name,
        targetAmount: data.targetAmount,
        currentAmount: 0,
        targetDate: new Date(data.targetDate),
        priority: data.priority || "MEDIUM",
        goalDetails: data.goalDetails ? (typeof data.goalDetails === 'string' ? data.goalDetails : JSON.stringify(data.goalDetails)) : undefined,
        status: "ACTIVE",
      },
      include: {
        contributions: true,
        scenarios: true,
      },
    });

    res.status(201).json({ goal });
  } catch (err) {
    next(err);
  }
}

export async function getGoalById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const goalId = parseInt(req.params.id, 10);

    const goal = await prisma.goal.findFirst({
      where: { id: goalId, userId },
      include: {
        contributions: { orderBy: { contributedAt: "desc" } },
        scenarios: { orderBy: { calculatedAt: "desc" } },
      },
    });

    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    const currentAmount = goal.contributions.reduce((sum, c) => sum + Number(c.amount), 0);
    const targetAmount = Number(goal.targetAmount);
    const percentComplete = targetAmount > 0 ? Math.min(100, round2((currentAmount / targetAmount) * 100)) : 0;

    res.json({
      goal: {
        ...goal,
        currentAmount: round2(currentAmount),
        percentComplete,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function updateGoal(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const goalId = parseInt(req.params.id, 10);
    const data = updateGoalSchema.parse(req.body);

    const existing = await prisma.goal.findFirst({ where: { id: goalId, userId } });
    if (!existing) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    const updated = await prisma.goal.update({
      where: { id: goalId },
      data: {
        ...(data.goalType && { goalType: data.goalType }),
        ...(data.name && { name: data.name }),
        ...(data.targetAmount !== undefined && { targetAmount: data.targetAmount }),
        ...(data.targetDate && { targetDate: new Date(data.targetDate) }),
        ...(data.priority && { priority: data.priority }),
        ...(data.status && { status: data.status }),
        ...(data.goalDetails !== undefined && { goalDetails: data.goalDetails !== undefined ? (data.goalDetails ? (typeof data.goalDetails === 'string' ? data.goalDetails : JSON.stringify(data.goalDetails)) : null) : undefined }),
      },
      include: {
        contributions: { orderBy: { contributedAt: "desc" } },
        scenarios: true,
      },
    });

    res.json({ goal: updated });
  } catch (err) {
    next(err);
  }
}

export async function deleteGoal(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const goalId = parseInt(req.params.id, 10);

    const existing = await prisma.goal.findFirst({ where: { id: goalId, userId } });
    if (!existing) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    await prisma.goal.delete({ where: { id: goalId } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

export async function addGoalContribution(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const goalId = parseInt(req.params.id, 10);
    const { amount, source } = contributionSchema.parse(req.body);

    const goal = await prisma.goal.findFirst({
      where: { id: goalId, userId },
      include: { contributions: true },
    });

    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    const result = await prisma.$transaction(async (tx) => {
      const contribution = await tx.goalContribution.create({
        data: {
          goalId,
          amount,
          source,
        },
      });

      const totalContributions = goal.contributions.reduce(
        (sum, c) => sum + Number(c.amount),
        0
      ) + amount;

      const isAchieved = totalContributions >= Number(goal.targetAmount);

      const updatedGoal = await tx.goal.update({
        where: { id: goalId },
        data: {
          currentAmount: totalContributions,
          ...(isAchieved && goal.status === "ACTIVE" ? { status: "ACHIEVED" } : {}),
        },
        include: {
          contributions: { orderBy: { contributedAt: "desc" } },
        },
      });

      if (isAchieved && goal.status === "ACTIVE") {
        await tx.notification.create({
          data: {
            userId,
            goalId,
            type: "GOAL_ACHIEVED",
            title: `Goal Achieved: ${goal.name}!`,
            message: `Congratulations! You have reached 100% of your target amount (₹${Number(goal.targetAmount).toLocaleString("en-IN")}) for ${goal.name}.`,
          },
        });
      }

      return { contribution, goal: updatedGoal };
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function getGoalProgress(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const goalId = parseInt(req.params.id, 10);

    const goal = await prisma.goal.findFirst({
      where: { id: goalId, userId },
      include: { contributions: true },
    });

    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    const currentAmount = goal.contributions.reduce((sum, c) => sum + Number(c.amount), 0);
    const targetAmount = Number(goal.targetAmount);
    const percentComplete = targetAmount > 0 ? Math.min(100, round2((currentAmount / targetAmount) * 100)) : 0;

    const now = new Date();
    const targetDate = new Date(goal.targetDate);
    const diffMonths = Math.max(
      1,
      Math.ceil((targetDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 30.44))
    );

    const remainingAmount = Math.max(0, targetAmount - currentAmount);
    const requiredMonthlySavings = round2(remainingAmount / diffMonths);

    // Profile monthly surplus
    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    const monthlyIncome = Number(profile?.monthlyIncome ?? 0);
    const monthlyExpenses = Number(profile?.monthlyExpenses ?? 0);
    const monthlySurplus = Math.max(0, monthlyIncome - monthlyExpenses);

    const onTrack = monthlySurplus >= requiredMonthlySavings;
    const projectedShortfall = onTrack ? 0 : round2(requiredMonthlySavings - monthlySurplus);

    res.json({
      goalId: goal.id,
      goalName: goal.name,
      targetAmount,
      currentAmount: round2(currentAmount),
      percentComplete,
      monthsRemaining: diffMonths,
      requiredMonthlySavings,
      monthlySurplus,
      onTrack,
      projectedShortfall,
      status: goal.status,
    });
  } catch (err) {
    next(err);
  }
}