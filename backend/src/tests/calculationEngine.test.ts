import { describe, it, expect } from "vitest";
import {
  calculateEMI,
  calculateSIPFutureValue,
  compareScenarios,
  calculateFinancialHealthScore,
  validateReturnAssumption,
} from "../services/calculationEngine.js";

describe("Calculation Engine Tests", () => {
  describe("4.1 calculateEMI", () => {
    it("calculates EMI correctly for standard loan", () => {
      // Loan ₹10,00,000 @ 9.5% for 5 years (60 months)
      const res = calculateEMI(1000000, 9.5, 60);
      expect(res.emi).toBeCloseTo(21001.9, 0);
      expect(res.totalPayment).toBeCloseTo(1260114, -2);
      expect(res.totalInterest).toBeCloseTo(260114, -2);
    });

    it("handles zero rate correctly", () => {
      const res = calculateEMI(60000, 0, 12);
      expect(res.emi).toBe(5000);
      expect(res.totalInterest).toBe(0);
      expect(res.totalPayment).toBe(60000);
    });

    it("handles edge cases with zero principal or tenure", () => {
      expect(calculateEMI(0, 10, 12).emi).toBe(0);
      expect(calculateEMI(10000, 10, 0).emi).toBe(0);
    });
  });

  describe("4.2 calculateSIPFutureValue", () => {
    it("calculates future value of monthly SIP correctly", () => {
      // ₹10,000/mo @ 12% for 12 months (1 year)
      // FV = 10000 * (((1+0.01)^12 - 1)/0.01) * (1+0.01) = 10000 * 12.6825 * 1.01 = ~128,093
      const fv = calculateSIPFutureValue(10000, 12, 12);
      expect(fv).toBeCloseTo(128093, -1);
    });

    it("handles zero return rate (plain savings)", () => {
      const fv = calculateSIPFutureValue(5000, 0, 10);
      expect(fv).toBe(50000);
    });

    it("applies guardrail for short horizon with expected return", () => {
      const g1 = validateReturnAssumption(6, 12);
      expect(g1.returnAssumptionType).toBe("MARKET_LINKED");
      expect(g1.disclaimer).toBeTruthy();

      const g2 = validateReturnAssumption(24, 8, "GUARANTEED");
      expect(g2.returnAssumptionType).toBe("GUARANTEED");
      expect(g2.disclaimer).toBeNull();
    });
  });

  describe("4.3 compareScenarios (Buy Now vs Wait)", () => {
    it("accurately compares buy now vs wait later", () => {
      const goal = {
        targetAmount: 1000000,
        availableFunds: 200000,
        monthlyContribution: 30000,
        assumedReturnRate: 10,
        preferredTenureMonths: 36,
        loanInterestRate: 11,
      };

      const result = compareScenarios(goal, 6);
      expect(result.buyNow.loanAmount).toBe(800000);
      expect(result.waitLater.loanAmount).toBeLessThan(800000);
      expect(result.waitLater.projectedSavings).toBeGreaterThan(180000);
      expect(result.comparison.savingsIfWait).toBeGreaterThan(0);
      expect(result.comparison.cheapestOption).toBe("waitLater");
    });
  });

  describe("4.4 calculateFinancialHealthScore", () => {
    it("scores healthy financial profile highly", () => {
      const healthy = {
        monthlyIncome: 150000,
        monthlyExpenses: 60000,
        totalMonthlyEMI: 15000,
        emergencyFund: 400000, // > 6 months
        totalAssets: 2000000,
        totalLiabilities: 500000,
        hasInsurance: true,
      };

      const res = calculateFinancialHealthScore(healthy);
      expect(res.score).toBeGreaterThan(80);
      expect(res.breakdown.insuranceScore).toBe(10);
      expect(res.metrics.emergencyFundMonths).toBeGreaterThanOrEqual(6);
    });

    it("scores distressed profile lower", () => {
      const distressed = {
        monthlyIncome: 50000,
        monthlyExpenses: 48000,
        totalMonthlyEMI: 30000, // 60% DTI
        emergencyFund: 5000,
        totalAssets: 50000,
        totalLiabilities: 500000,
        hasInsurance: false,
      };

      const res = calculateFinancialHealthScore(distressed);
      expect(res.score).toBeLessThan(40);
    });
  });
});
