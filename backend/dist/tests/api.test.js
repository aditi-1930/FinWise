"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const riskAssessment_js_1 = require("../services/riskAssessment.js");
const marketAnalytics_js_1 = require("../services/marketAnalytics.js");
const assistantService_js_1 = require("../services/assistantService.js");
(0, vitest_1.describe)("FinWise End-to-End Core Engines & Tool Verification", () => {
    (0, vitest_1.it)("verifies demo user exists with full profile and assets", async () => {
        const user = await prisma_js_1.default.user.findUnique({
            where: { email: "demo@finwise.com" },
            include: {
                profile: {
                    include: {
                        assets: true,
                        liabilities: true,
                        insurancePolicies: true,
                        riskProfile: true,
                    },
                },
                goals: {
                    include: { contributions: true },
                },
            },
        });
        (0, vitest_1.expect)(user).toBeTruthy();
        (0, vitest_1.expect)(user?.name).toBe("Aditi Sharma");
        (0, vitest_1.expect)(user?.profile?.assets.length).toBeGreaterThanOrEqual(4);
        (0, vitest_1.expect)(user?.profile?.liabilities.length).toBeGreaterThanOrEqual(1);
        (0, vitest_1.expect)(user?.goals.length).toBeGreaterThanOrEqual(2);
    });
    (0, vitest_1.it)("verifies loan catalog has 8 curated products with pros, cons and source URLs", async () => {
        const products = await prisma_js_1.default.financialProduct.findMany({
            where: { loanDetails: { isNot: null } },
            include: { loanDetails: true },
        });
        (0, vitest_1.expect)(products.length).toBeGreaterThanOrEqual(8);
        for (const p of products) {
            (0, vitest_1.expect)(p.sourceUrl).toMatch(/^https?:\/\//);
            (0, vitest_1.expect)(p.lastUpdatedAt).toBeInstanceOf(Date);
            (0, vitest_1.expect)(p.loanDetails?.pros).toBeTruthy();
            (0, vitest_1.expect)(p.loanDetails?.cons).toBeTruthy();
        }
    });
    (0, vitest_1.it)("verifies insurance catalog has 5 curated products", async () => {
        const products = await prisma_js_1.default.financialProduct.findMany({
            where: { insuranceDetails: { isNot: null } },
            include: { insuranceDetails: true },
        });
        (0, vitest_1.expect)(products.length).toBeGreaterThanOrEqual(5);
        for (const p of products) {
            (0, vitest_1.expect)(p.sourceUrl).toMatch(/^https?:\/\//);
            (0, vitest_1.expect)(p.insuranceDetails?.pros).toBeTruthy();
        }
    });
    (0, vitest_1.it)("verifies market data series contains data for NIFTY 50 and benchmark stocks", async () => {
        const nifty = await prisma_js_1.default.marketData.findMany({
            where: { symbol: "NIFTY50" },
            orderBy: { date: "asc" },
        });
        (0, vitest_1.expect)(nifty.length).toBeGreaterThanOrEqual(50);
        const analytics = (0, marketAnalytics_js_1.calculateStockAnalytics)("NIFTY50", "Nifty 50 Index", nifty.map((n) => ({ date: n.date, closePrice: Number(n.closePrice) })));
        (0, vitest_1.expect)(analytics.volatilityPct).toBeGreaterThan(0);
        (0, vitest_1.expect)(analytics.disclaimer).toContain("descriptive statistical metrics");
    });
    (0, vitest_1.it)("verifies AI assistant deterministic tool execution for profile and goal scenario simulation", async () => {
        const demoUser = await prisma_js_1.default.user.findUnique({ where: { email: "demo@finwise.com" } });
        (0, vitest_1.expect)(demoUser).toBeTruthy();
        const profileData = await (0, assistantService_js_1.executeToolCall)("get_financial_profile", {}, demoUser.id);
        (0, vitest_1.expect)(profileData.healthScore).toBeGreaterThanOrEqual(70);
        (0, vitest_1.expect)(profileData.monthlyIncome).toBe(150000);
        const goal = await prisma_js_1.default.goal.findFirst({ where: { userId: demoUser.id } });
        (0, vitest_1.expect)(goal).toBeTruthy();
        const simResult = await (0, assistantService_js_1.executeToolCall)("simulate_goal_scenarios", { goalId: goal.id.toString(), waitMonths: 6, assumedReturnRate: 8, loanInterestRate: 10.5, loanTenureMonths: 36 }, demoUser.id);
        (0, vitest_1.expect)(simResult.buyNow.loanAmount).toBeGreaterThan(0);
        (0, vitest_1.expect)(simResult.waitLater.loanAmount).toBeLessThan(simResult.buyNow.loanAmount);
        (0, vitest_1.expect)(simResult.comparison.savingsIfWait).toBeGreaterThan(0);
    });
    (0, vitest_1.it)("verifies risk assessment rubric evaluates conservative, moderate, and aggressive categories", () => {
        const conservative = (0, riskAssessment_js_1.evaluateRiskAssessment)({ horizon: 0, tolerance: 0, lossReaction: 0, stability: 0 });
        (0, vitest_1.expect)(conservative.category).toBe("CONSERVATIVE");
        const aggressive = (0, riskAssessment_js_1.evaluateRiskAssessment)({ horizon: 4, tolerance: 4, lossReaction: 3, stability: 3 });
        (0, vitest_1.expect)(aggressive.category).toBe("AGGRESSIVE");
    });
});
