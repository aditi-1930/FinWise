"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = getProfile;
exports.updateProfile = updateProfile;
exports.addAsset = addAsset;
exports.updateAsset = updateAsset;
exports.deleteAsset = deleteAsset;
exports.addLiability = addLiability;
exports.updateLiability = updateLiability;
exports.deleteLiability = deleteLiability;
exports.addInsurance = addInsurance;
exports.updateInsurance = updateInsurance;
exports.deleteInsurance = deleteInsurance;
exports.submitRiskAssessment = submitRiskAssessment;
exports.getProfileHistory = getProfileHistory;
const zod_1 = require("zod");
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const calculationEngine_js_1 = require("../services/calculationEngine.js");
const riskAssessment_js_1 = require("../services/riskAssessment.js");
const updateProfileSchema = zod_1.z.object({
    monthlyIncome: zod_1.z.number().nonnegative().optional(),
    annualIncome: zod_1.z.number().nonnegative().optional(),
    monthlyExpenses: zod_1.z.number().nonnegative().optional(),
    emergencyFund: zod_1.z.number().nonnegative().optional(),
    creditScore: zod_1.z.number().min(300).max(900).nullable().optional(),
    changeReason: zod_1.z.string().optional(),
});
const assetSchema = zod_1.z.object({
    assetType: zod_1.z.enum([
        "SAVINGS", "FD", "MUTUAL_FUND", "STOCK", "GOLD", "PROPERTY", "PPF", "NPS", "OTHER"
    ]),
    name: zod_1.z.string().min(1),
    currentValue: zod_1.z.number().positive(),
    purchaseValue: zod_1.z.number().nonnegative().optional().nullable(),
    institution: zod_1.z.string().optional().nullable(),
});
const liabilitySchema = zod_1.z.object({
    liabilityType: zod_1.z.enum([
        "EDUCATION_LOAN", "HOME_LOAN", "PERSONAL_LOAN", "VEHICLE_LOAN", "CREDIT_CARD", "OTHER"
    ]),
    name: zod_1.z.string().min(1),
    principalAmount: zod_1.z.number().positive(),
    outstandingAmount: zod_1.z.number().nonnegative(),
    interestRate: zod_1.z.number().min(0).max(100),
    monthlyEmi: zod_1.z.number().nonnegative(),
    remainingMonths: zod_1.z.number().int().nonnegative(),
    institution: zod_1.z.string().optional().nullable(),
    startDate: zod_1.z.string().or(zod_1.z.date()),
    endDate: zod_1.z.string().or(zod_1.z.date()).optional().nullable(),
    status: zod_1.z.enum(["ACTIVE", "CLOSED", "DEFAULTED"]).optional(),
});
const insuranceSchema = zod_1.z.object({
    policyType: zod_1.z.enum(["HEALTH", "LIFE", "VEHICLE", "OTHER"]),
    provider: zod_1.z.string().min(1),
    policyName: zod_1.z.string().min(1),
    coverageAmount: zod_1.z.number().positive(),
    premiumAmount: zod_1.z.number().positive(),
    premiumFrequency: zod_1.z.string(), // "MONTHLY" | "ANNUAL"
    startDate: zod_1.z.string().or(zod_1.z.date()),
    renewalDate: zod_1.z.string().or(zod_1.z.date()).optional().nullable(),
    status: zod_1.z.enum(["ACTIVE", "LAPSED", "CLOSED"]).optional(),
});
async function getProfile(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        let profile = await prisma_js_1.default.financialProfile.findUnique({
            where: { userId },
            include: {
                assets: { orderBy: { currentValue: "desc" } },
                liabilities: { orderBy: { outstandingAmount: "desc" } },
                insurancePolicies: true,
                riskProfile: true,
            },
        });
        if (!profile) {
            profile = await prisma_js_1.default.financialProfile.create({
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
        const totalAssets = profile.assets.reduce((sum, a) => sum + Number(a.currentValue), 0);
        const totalLiabilities = profile.liabilities
            .filter((l) => l.status === "ACTIVE")
            .reduce((sum, l) => sum + Number(l.outstandingAmount), 0);
        const totalMonthlyEMI = profile.liabilities
            .filter((l) => l.status === "ACTIVE")
            .reduce((sum, l) => sum + Number(l.monthlyEmi), 0);
        const hasInsurance = profile.insurancePolicies.some((p) => p.status === "ACTIVE");
        const healthAnalysis = (0, calculationEngine_js_1.calculateFinancialHealthScore)({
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
                totalAssets: (0, calculationEngine_js_1.round2)(totalAssets),
                totalLiabilities: (0, calculationEngine_js_1.round2)(totalLiabilities),
                totalMonthlyEMI: (0, calculationEngine_js_1.round2)(totalMonthlyEMI),
                netWorth: (0, calculationEngine_js_1.round2)(totalAssets - totalLiabilities),
            },
            healthAnalysis,
        });
    }
    catch (err) {
        next(err);
    }
}
async function updateProfile(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const data = updateProfileSchema.parse(req.body);
        const currentProfile = await prisma_js_1.default.financialProfile.findUnique({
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
        const updatedProfile = await prisma_js_1.default.$transaction(async (tx) => {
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
    }
    catch (err) {
        next(err);
    }
}
// Assets CRUD
async function addAsset(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const data = assetSchema.parse(req.body);
        const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
        if (!profile) {
            res.status(404).json({ error: "Profile not found" });
            return;
        }
        const asset = await prisma_js_1.default.asset.create({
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
    }
    catch (err) {
        next(err);
    }
}
async function updateAsset(req, res, next) {
    try {
        const assetId = parseInt(req.params.id, 10);
        const data = assetSchema.partial().parse(req.body);
        const asset = await prisma_js_1.default.asset.update({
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
    }
    catch (err) {
        next(err);
    }
}
async function deleteAsset(req, res, next) {
    try {
        const assetId = parseInt(req.params.id, 10);
        await prisma_js_1.default.asset.delete({ where: { id: assetId } });
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
}
// Liabilities CRUD
async function addLiability(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const data = liabilitySchema.parse(req.body);
        const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
        if (!profile) {
            res.status(404).json({ error: "Profile not found" });
            return;
        }
        const liability = await prisma_js_1.default.liability.create({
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
    }
    catch (err) {
        next(err);
    }
}
async function updateLiability(req, res, next) {
    try {
        const liabilityId = parseInt(req.params.id, 10);
        const data = liabilitySchema.partial().parse(req.body);
        const liability = await prisma_js_1.default.liability.update({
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
    }
    catch (err) {
        next(err);
    }
}
async function deleteLiability(req, res, next) {
    try {
        const liabilityId = parseInt(req.params.id, 10);
        await prisma_js_1.default.liability.delete({ where: { id: liabilityId } });
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
}
// Insurance CRUD
async function addInsurance(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const data = insuranceSchema.parse(req.body);
        const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
        if (!profile) {
            res.status(404).json({ error: "Profile not found" });
            return;
        }
        const policy = await prisma_js_1.default.userInsurancePolicy.create({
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
    }
    catch (err) {
        next(err);
    }
}
async function updateInsurance(req, res, next) {
    try {
        const policyId = parseInt(req.params.id, 10);
        const data = insuranceSchema.partial().parse(req.body);
        const policy = await prisma_js_1.default.userInsurancePolicy.update({
            where: { id: policyId },
            data: {
                ...(data.coverageAmount !== undefined && { coverageAmount: data.coverageAmount }),
                ...(data.premiumAmount !== undefined && { premiumAmount: data.premiumAmount }),
                ...(data.renewalDate && { renewalDate: new Date(data.renewalDate) }),
                ...(data.status && { status: data.status }),
            },
        });
        res.json({ policy });
    }
    catch (err) {
        next(err);
    }
}
async function deleteInsurance(req, res, next) {
    try {
        const policyId = parseInt(req.params.id, 10);
        await prisma_js_1.default.userInsurancePolicy.delete({ where: { id: policyId } });
        res.status(204).send();
    }
    catch (err) {
        next(err);
    }
}
// Risk Assessment Rubric
async function submitRiskAssessment(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const { answers } = req.body; // e.g. { horizon: 3, tolerance: 3, lossReaction: 2, stability: 3 }
        const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
        if (!profile) {
            res.status(404).json({ error: "Profile not found" });
            return;
        }
        const evaluation = (0, riskAssessment_js_1.evaluateRiskAssessment)(answers || {});
        const riskProfile = await prisma_js_1.default.riskProfile.upsert({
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
    }
    catch (err) {
        next(err);
    }
}
// Profile History
async function getProfileHistory(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
        if (!profile) {
            res.status(404).json({ error: "Profile not found" });
            return;
        }
        const history = await prisma_js_1.default.financialProfileHistory.findMany({
            where: { profileId: profile.id },
            orderBy: { changedAt: "asc" },
        });
        res.json({ history });
    }
    catch (err) {
        next(err);
    }
}
