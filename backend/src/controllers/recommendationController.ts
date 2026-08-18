import { Response, NextFunction } from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { AuthenticatedRequest } from "../types/index.js";

const updateStatusSchema = z.object({
  status: z.enum(["ACTIVE", "DISMISSED", "ACTED_ON", "EXPIRED"]),
});

export async function getRecommendations(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const { status } = req.query;

    const where: any = { userId };
    if (status) {
      where.status = status as string;
    } else {
      where.status = "ACTIVE";
    }

    const recommendations = await prisma.recommendation.findMany({
      where,
      include: {
        goal: { select: { id: true, name: true, targetAmount: true } },
        plan: { select: { id: true, planType: true, financialHealthScore: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    res.json({ recommendations });
  } catch (err) {
    next(err);
  }
}

export async function updateRecommendationStatus(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const id = parseInt(req.params.id, 10);
    const { status } = updateStatusSchema.parse(req.body);

    const rec = await prisma.recommendation.findFirst({ where: { id, userId } });
    if (!rec) {
      res.status(404).json({ error: "Recommendation not found" });
      return;
    }

    const updated = await prisma.recommendation.update({
      where: { id },
      data: { status },
    });

    res.json({ recommendation: updated });
  } catch (err) {
    next(err);
  }
}