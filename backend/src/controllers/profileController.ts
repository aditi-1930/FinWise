import { Response, NextFunction } from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { AuthenticatedRequest } from "../types/index.js";
import { calculateFinancialHealthScore, round2 } from "../services/calculationEngine.js";
import { evaluateRiskAssessment } from "../services/riskAssessment.js";

const updateProfileSchema = z.object({
  monthlyIncome: z.number().nonnegative().optional(),
  annualIncome: z.number().nonnegative().optional(),
  monthlyExpenses: z.number().nonnegative().optional(),
  emergencyFund: z.number().nonnegative().optional(),
  creditScore: z.number().min(300).max(900).nullable().optional(),
  changeReason: z.string().optional(),
});

const assetSchema = z.object({
  assetType: z.enum([
    "SAVINGS", "FD", "MUTUAL_FUND", "STOCK", "GOLD", "PROPERTY", "PPF", "NPS", "OTHER"
  ]),
  name: z.string().min(1),
  currentValue: z.number().positive(),
  purchaseValue: z.number().nonnegative().optional().nullable(),
  institution: z.string().optional().nullable(),
});

const liabilitySchema = z.object({
  liabilityType: z.enum([
    "EDUCATION_LOAN", "HOME_LOAN", "PERSONAL_LOAN", "VEHICLE_LOAN", "CREDIT_CARD", "OTHER"
  ]),
  name: z.string().min(1),
  principalAmount: z.number().positive(),
  outstandingAmount: z.number().nonnegative(),
  interestRate: z.number().min(0).max(100),
  monthlyEmi: z.number().nonnegative(),
  remainingMonths: z.number().int().nonnegative(),
  institution: z.string().optional().nullable(),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()).optional().nullable(),
  status: z.enum(["ACTIVE", "CLOSED", "DEFAULTED"]).optional(),
});

const insuranceSchema = z.object({
  policyType: z.enum(["HEALTH", "LIFE", "VEHICLE", "OTHER"]),
  provider: z.string().min(1),
  policyName: z.string().min(1),
  coverageAmount: z.number().positive(),
  premiumAmount: z.number().positive(),
  premiumFrequency: z.string(), // "MONTHLY" | "ANNUAL"
  startDate: z.string().or(z.date()),
  renewalDate: z.string().or(z.date()).optional().nullable(),
  status: z.enum(["ACTIVE", "LAPSED", "CLOSED"]).optional(),
});

export async function getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);

    let profile = await prisma.financialProfile.findUnique({
      where: { userId },
      include: {
        assets: { orderBy: { currentValue: "desc" } },
        liabilities: { orderBy: { outstandingAmount: "desc" } },
        insurancePolicies: true,
        riskProfile: true,
      },
    });

    if (!profile) {
      profile = await prisma.financialProfile.create({
        data: {
          userId,
          monthlyIncome: 0,
          annualIncome: 0,
          monthlyExpenses: 0,
          emergencyFund: 0,
          profileCompleted: false,
        },
        include: {
          assets: true,
          liabilities: true,
          insurancePolicies: true,
          riskProfile: true,
        },
      });
    }

    const totalAssets = profile.assets.reduce(
      (sum, a) => sum + Number(a.currentValue),
      0
    );
    const totalLiabilities = profile.liabilities
      .filter((l) => l.status === "ACTIVE")
      .reduce((sum, l) => sum + Number(l.outstandingAmount), 0);
    const totalMonthlyEMI = profile.liabilities
      .filter((l) => l.status === "ACTIVE")
      .reduce((sum, l) => sum + Number(l.monthlyEmi), 0);
    const hasInsurance = profile.insurancePolicies.some(
      (p) => p.status === "ACTIVE"
    );

    const healthAnalysis = calculateFinancialHealthScore({
      monthlyIncome: Number(profile.monthlyIncome),
      monthlyExpenses: Number(profile.monthlyExpenses),
      totalMonthlyEMI,
      emergencyFund: Number(profile.emergencyFund),
      totalAssets,
      totalLiabilities,
      hasInsurance,
    });

    res.json({
      profile: {
        ...profile,
        totalAssets: round2(totalAssets),
        totalLiabilities: round2(totalLiabilities),
        totalMonthlyEMI: round2(totalMonthlyEMI),
        netWorth: round2(totalAssets - totalLiabilities),
      },
      healthAnalysis,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const data = updateProfileSchema.parse(req.body);

    const currentProfile = await prisma.financialProfile.findUnique({
      where: { userId },
      include: { assets: true, liabilities: true },
    });

    if (!currentProfile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const monthlyIncome = data.monthlyIncome ?? Number(currentProfile.monthlyIncome);
    const annualIncome = data.annualIncome ?? (data.monthlyIncome ? data.monthlyIncome * 12 : Number(currentProfile.annualIncome));
    const monthlyExpenses = data.monthlyExpenses ?? Number(currentProfile.monthlyExpenses);
    const emergencyFund = data.emergencyFund ?? Number(currentProfile.emergencyFund);
    const creditScore = data.creditScore !== undefined ? data.creditScore : currentProfile.creditScore;

    const totalAssets = currentProfile.assets.reduce((sum, a) => sum + Number(a.currentValue), 0);
    const totalLiabilities = currentProfile.liabilities
      .filter((l) => l.status === "ACTIVE")
      .reduce((sum, l) => sum + Number(l.outstandingAmount), 0);

    const updatedProfile = await prisma.$transaction(async (tx) => {
      const updated = await tx.financialProfile.update({
        where: { userId },
        data: {
          monthlyIncome,
          annualIncome,
          monthlyExpenses,
          emergencyFund,
          creditScore,
          profileCompleted: monthlyIncome > 0 && monthlyExpenses > 0,
          lastReviewedAt: new Date(),
        },
        include: {
          assets: true,
          liabilities: true,
          insurancePolicies: true,
          riskProfile: true,
        },
      });

      // Write snapshot history
      await tx.financialProfileHistory.create({
        data: {
          profileId: updated.id,
          monthlyIncome,
          monthlyExpenses,
          totalAssets,
          totalLiabilities,
          changeReason: data.changeReason || "Profile updated",
        },
      });

      // Mark financial plans as stale
      await tx.financialPlan.updateMany({
        where: { profileId: updated.id, isStale: false },
        data: { isStale: true },
      });

      return updated;
    });

    res.json({ profile: updatedProfile });
  } catch (err) {
    next(err);
  }
}

// Assets CRUD
export async function addAsset(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const data = assetSchema.parse(req.body);

    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const asset = await prisma.asset.create({
      data: {
        profileId: profile.id,
        assetType: data.assetType,
        name: data.name,
        currentValue: data.currentValue,
        purchaseValue: data.purchaseValue,
        institution: data.institution,
      },
    });

    res.status(201).json({ asset });
  } catch (err) {
    next(err);
  }
}

export async function updateAsset(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const assetId = parseInt(req.params.id, 10);
    const data = assetSchema.partial().parse(req.body);

    const asset = await prisma.asset.update({
      where: { id: assetId },
      data: {
        ...(data.assetType && { assetType: data.assetType }),
        ...(data.name && { name: data.name }),
        ...(data.currentValue !== undefined && { currentValue: data.currentValue }),
        ...(data.purchaseValue !== undefined && { purchaseValue: data.purchaseValue }),
        ...(data.institution !== undefined && { institution: data.institution }),
      },
    });

    res.json({ asset });
  } catch (err) {
    next(err);
  }
}

export async function deleteAsset(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const assetId = parseInt(req.params.id, 10);
    await prisma.asset.delete({ where: { id: assetId } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// Liabilities CRUD
export async function addLiability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const data = liabilitySchema.parse(req.body);

    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const liability = await prisma.liability.create({
      data: {
        profileId: profile.id,
        liabilityType: data.liabilityType,
        name: data.name,
        principalAmount: data.principalAmount,
        outstandingAmount: data.outstandingAmount,
        interestRate: data.interestRate,
        monthlyEmi: data.monthlyEmi,
        remainingMonths: data.remainingMonths,
        institution: data.institution,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
        status: data.status || "ACTIVE",
      },
    });

    res.status(201).json({ liability });
  } catch (err) {
    next(err);
  }
}

export async function updateLiability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const liabilityId = parseInt(req.params.id, 10);
    const data = liabilitySchema.partial().parse(req.body);

    const liability = await prisma.liability.update({
      where: { id: liabilityId },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.outstandingAmount !== undefined && { outstandingAmount: data.outstandingAmount }),
        ...(data.interestRate !== undefined && { interestRate: data.interestRate }),
        ...(data.monthlyEmi !== undefined && { monthlyEmi: data.monthlyEmi }),
        ...(data.remainingMonths !== undefined && { remainingMonths: data.remainingMonths }),
        ...(data.status && { status: data.status }),
      },
    });

    res.json({ liability });
  } catch (err) {
    next(err);
  }
}

export async function deleteLiability(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const liabilityId = parseInt(req.params.id, 10);
    await prisma.liability.delete({ where: { id: liabilityId } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// Insurance CRUD
export async function addInsurance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const data = insuranceSchema.parse(req.body);

    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const policy = await prisma.userInsurancePolicy.create({
      data: {
        profileId: profile.id,
        policyType: data.policyType,
        provider: data.provider,
        policyName: data.policyName,
        coverageAmount: data.coverageAmount,
        premiumAmount: data.premiumAmount,
        premiumFrequency: data.premiumFrequency,
        startDate: new Date(data.startDate),
        renewalDate: data.renewalDate ? new Date(data.renewalDate) : null,
        status: data.status || "ACTIVE",
      },
    });

    res.status(201).json({ policy });
  } catch (err) {
    next(err);
  }
}

export async function updateInsurance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const policyId = parseInt(req.params.id, 10);
    const data = insuranceSchema.partial().parse(req.body);

    const policy = await prisma.userInsurancePolicy.update({
      where: { id: policyId },
      data: {
        ...(data.coverageAmount !== undefined && { coverageAmount: data.coverageAmount }),
        ...(data.premiumAmount !== undefined && { premiumAmount: data.premiumAmount }),
        ...(data.renewalDate && { renewalDate: new Date(data.renewalDate) }),
        ...(data.status && { status: data.status }),
      },
    });

    res.json({ policy });
  } catch (err) {
    next(err);
  }
}

export async function deleteInsurance(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const policyId = parseInt(req.params.id, 10);
    await prisma.userInsurancePolicy.delete({ where: { id: policyId } });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

// Risk Assessment Rubric
export async function submitRiskAssessment(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const { answers } = req.body; // e.g. { horizon: 3, tolerance: 3, lossReaction: 2, stability: 3 }

    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const evaluation = evaluateRiskAssessment(answers || {});

    const riskProfile = await prisma.riskProfile.upsert({
      where: { profileId: profile.id },
      update: {
        score: evaluation.score,
        category: evaluation.category,
        assessmentVersion: evaluation.assessmentVersion,
        assessedAt: new Date(),
      },
      create: {
        profileId: profile.id,
        score: evaluation.score,
        category: evaluation.category,
        assessmentVersion: evaluation.assessmentVersion,
        assessedAt: new Date(),
      },
    });

    res.json({ riskProfile, evaluation });
  } catch (err) {
    next(err);
  }
}

// Profile History
export async function getProfileHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    if (!profile) {
      res.status(404).json({ error: "Profile not found" });
      return;
    }

    const history = await prisma.financialProfileHistory.findMany({
      where: { profileId: profile.id },
      orderBy: { changedAt: "asc" },
    });

    res.json({ history });
  } catch (err) {
    next(err);
  }
}