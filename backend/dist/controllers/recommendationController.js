"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRecommendations = getRecommendations;
exports.updateRecommendationStatus = updateRecommendationStatus;
const zod_1 = require("zod");
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const updateStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(["ACTIVE", "DISMISSED", "ACTED_ON", "EXPIRED"]),
});
async function getRecommendations(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const { status } = req.query;
        const where = { userId };
        if (status) {
            where.status = status;
        }
        else {
            where.status = "ACTIVE";
        }
        const recommendations = await prisma_js_1.default.recommendation.findMany({
            where,
            include: {
                goal: { select: { id: true, name: true, targetAmount: true } },
                plan: { select: { id: true, planType: true, financialHealthScore: true } },
            },
            orderBy: { createdAt: "desc" },
        });
        res.json({ recommendations });
    }
    catch (err) {
        next(err);
    }
}
async function updateRecommendationStatus(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const id = parseInt(req.params.id, 10);
        const { status } = updateStatusSchema.parse(req.body);
        const rec = await prisma_js_1.default.recommendation.findFirst({ where: { id, userId } });
        if (!rec) {
            res.status(404).json({ error: "Recommendation not found" });
            return;
        }
        const updated = await prisma_js_1.default.recommendation.update({
            where: { id },
            data: { status },
        });
        res.json({ recommendation: updated });
    }
    catch (err) {
        next(err);
    }
}
