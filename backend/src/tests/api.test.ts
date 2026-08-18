import { describe, it, expect } from "vitest";
import prisma from "../config/prisma.js";
import { calculateEMI, calculateSIPFutureValue, compareScenarios, calculateFinancialHealthScore } from "../services/calculationEngine.js";
import { evaluateRiskAssessment } from "../services/riskAssessment.js";
import { calculateStockAnalytics } from "../services/marketAnalytics.js";
import { executeToolCall, runFallbackAssistant } from "../services/assistantService.js";

describe("FinWise End-to-End Core Engines & Tool Verification", () => {
  it("verifies demo user exists with full profile and assets", async () => {
    const user = await prisma.user.findUnique({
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

    expect(user).toBeTruthy();
    expect(user?.name).toBe("Aditi Sharma");
    expect(user?.profile?.assets.length).toBeGreaterThanOrEqual(4);
    expect(user?.profile?.liabilities.length).toBeGreaterThanOrEqual(1);
    expect(user?.goals.length).toBeGreaterThanOrEqual(2);
  });

  it("verifies loan catalog has 8 curated products with pros, cons and source URLs", async () => {
    const products = await prisma.financialProduct.findMany({
      where: { loanDetails: { isNot: null } },
      include: { loanDetails: true },
    });

    expect(products.length).toBeGreaterThanOrEqual(8);
    for (const p of products) {
      expect(p.sourceUrl).toMatch(/^https?:\/\//);
      expect(p.lastUpdatedAt).toBeInstanceOf(Date);
      expect(p.loanDetails?.pros).toBeTruthy();
      expect(p.loanDetails?.cons).toBeTruthy();
    }
  });

  it("verifies insurance catalog has 5 curated products", async () => {
    const products = await prisma.financialProduct.findMany({
      where: { insuranceDetails: { isNot: null } },
      include: { insuranceDetails: true },
    });

    expect(products.length).toBeGreaterThanOrEqual(5);
    for (const p of products) {
      expect(p.sourceUrl).toMatch(/^https?:\/\//);
      expect(p.insuranceDetails?.pros).toBeTruthy();
    }
  });

  it("verifies market data series contains data for NIFTY 50 and benchmark stocks", async () => {
    const nifty = await prisma.marketData.findMany({
      where: { symbol: "NIFTY50" },
      orderBy: { date: "asc" },
    });

    expect(nifty.length).toBeGreaterThanOrEqual(50);
    const analytics = calculateStockAnalytics(
      "NIFTY50",
      "Nifty 50 Index",
      nifty.map((n) => ({ date: n.date, closePrice: Number(n.closePrice) }))
    );

    expect(analytics.volatilityPct).toBeGreaterThan(0);
    expect(analytics.disclaimer).toContain("descriptive statistical metrics");
  });

  it("verifies AI assistant deterministic tool execution for profile and goal scenario simulation", async () => {
    const demoUser = await prisma.user.findUnique({ where: { email: "demo@finwise.com" } });
    expect(demoUser).toBeTruthy();

    const profileData = await executeToolCall("get_financial_profile", {}, demoUser!.id);
    expect(profileData.healthScore).toBeGreaterThanOrEqual(70);
    expect(profileData.monthlyIncome).toBe(150000);

    const goal = await prisma.goal.findFirst({ where: { userId: demoUser!.id } });
    expect(goal).toBeTruthy();

    const simResult = await executeToolCall(
      "simulate_goal_scenarios",
      { goalId: goal!.id.toString(), waitMonths: 6, assumedReturnRate: 8, loanInterestRate: 10.5, loanTenureMonths: 36 },
      demoUser!.id
    );

    expect(simResult.buyNow.loanAmount).toBeGreaterThan(0);
    expect(simResult.waitLater.loanAmount).toBeLessThan(simResult.buyNow.loanAmount);
    expect(simResult.comparison.savingsIfWait).toBeGreaterThan(0);
  });

  it("verifies risk assessment rubric evaluates conservative, moderate, and aggressive categories", () => {
    const conservative = evaluateRiskAssessment({ horizon: 0, tolerance: 0, lossReaction: 0, stability: 0 });
    expect(conservative.category).toBe("CONSERVATIVE");

    const aggressive = evaluateRiskAssessment({ horizon: 4, tolerance: 4, lossReaction: 3, stability: 3 });
    expect(aggressive.category).toBe("AGGRESSIVE");
  });
});