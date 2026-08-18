"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const calculationEngine_js_1 = require("../services/calculationEngine.js");
(0, vitest_1.describe)("Calculation Engine Tests", () => {
    (0, vitest_1.describe)("4.1 calculateEMI", () => {
        (0, vitest_1.it)("calculates EMI correctly for standard loan", () => {
            // Loan ₹10,00,000 @ 9.5% for 5 years (60 months)
            const res = (0, calculationEngine_js_1.calculateEMI)(1000000, 9.5, 60);
            (0, vitest_1.expect)(res.emi).toBeCloseTo(21001.9, 0);
            (0, vitest_1.expect)(res.totalPayment).toBeCloseTo(1260114, -2);
            (0, vitest_1.expect)(res.totalInterest).toBeCloseTo(260114, -2);
        });
        (0, vitest_1.it)("handles zero rate correctly", () => {
            const res = (0, calculationEngine_js_1.calculateEMI)(60000, 0, 12);
            (0, vitest_1.expect)(res.emi).toBe(5000);
            (0, vitest_1.expect)(res.totalInterest).toBe(0);
            (0, vitest_1.expect)(res.totalPayment).toBe(60000);
        });
        (0, vitest_1.it)("handles edge cases with zero principal or tenure", () => {
            (0, vitest_1.expect)((0, calculationEngine_js_1.calculateEMI)(0, 10, 12).emi).toBe(0);
            (0, vitest_1.expect)((0, calculationEngine_js_1.calculateEMI)(10000, 10, 0).emi).toBe(0);
        });
    });
    (0, vitest_1.describe)("4.2 calculateSIPFutureValue", () => {
        (0, vitest_1.it)("calculates future value of monthly SIP correctly", () => {
            // ₹10,000/mo @ 12% for 12 months (1 year)
            // FV = 10000 * (((1+0.01)^12 - 1)/0.01) * (1+0.01) = 10000 * 12.6825 * 1.01 = ~128,093
            const fv = (0, calculationEngine_js_1.calculateSIPFutureValue)(10000, 12, 12);
            (0, vitest_1.expect)(fv).toBeCloseTo(128093, -1);
        });
        (0, vitest_1.it)("handles zero return rate (plain savings)", () => {
            const fv = (0, calculationEngine_js_1.calculateSIPFutureValue)(5000, 0, 10);
            (0, vitest_1.expect)(fv).toBe(50000);
        });
        (0, vitest_1.it)("applies guardrail for short horizon with expected return", () => {
            const g1 = (0, calculationEngine_js_1.validateReturnAssumption)(6, 12);
            (0, vitest_1.expect)(g1.returnAssumptionType).toBe("MARKET_LINKED");
            (0, vitest_1.expect)(g1.disclaimer).toBeTruthy();
            const g2 = (0, calculationEngine_js_1.validateReturnAssumption)(24, 8, "GUARANTEED");
            (0, vitest_1.expect)(g2.returnAssumptionType).toBe("GUARANTEED");
            (0, vitest_1.expect)(g2.disclaimer).toBeNull();
        });
    });
    (0, vitest_1.describe)("4.3 compareScenarios (Buy Now vs Wait)", () => {
        (0, vitest_1.it)("accurately compares buy now vs wait later", () => {
            const goal = {
                targetAmount: 1000000,
                availableFunds: 200000,
                monthlyContribution: 30000,
                assumedReturnRate: 10,
                preferredTenureMonths: 36,
                loanInterestRate: 11,
            };
            const result = (0, calculationEngine_js_1.compareScenarios)(goal, 6);
            (0, vitest_1.expect)(result.buyNow.loanAmount).toBe(800000);
            (0, vitest_1.expect)(result.waitLater.loanAmount).toBeLessThan(800000);
            (0, vitest_1.expect)(result.waitLater.projectedSavings).toBeGreaterThan(180000);
            (0, vitest_1.expect)(result.comparison.savingsIfWait).toBeGreaterThan(0);
            (0, vitest_1.expect)(result.comparison.cheapestOption).toBe("waitLater");
        });
    });
    (0, vitest_1.describe)("4.4 calculateFinancialHealthScore", () => {
        (0, vitest_1.it)("scores healthy financial profile highly", () => {
            const healthy = {
                monthlyIncome: 150000,
                monthlyExpenses: 60000,
                totalMonthlyEMI: 15000,
                emergencyFund: 400000, // > 6 months
                totalAssets: 2000000,
                totalLiabilities: 500000,
                hasInsurance: true,
            };
            const res = (0, calculationEngine_js_1.calculateFinancialHealthScore)(healthy);
            (0, vitest_1.expect)(res.score).toBeGreaterThan(80);
            (0, vitest_1.expect)(res.breakdown.insuranceScore).toBe(10);
            (0, vitest_1.expect)(res.metrics.emergencyFundMonths).toBeGreaterThanOrEqual(6);
        });
        (0, vitest_1.it)("scores distressed profile lower", () => {
            const distressed = {
                monthlyIncome: 50000,
                monthlyExpenses: 48000,
                totalMonthlyEMI: 30000, // 60% DTI
                emergencyFund: 5000,
                totalAssets: 50000,
                totalLiabilities: 500000,
                hasInsurance: false,
            };
            const res = (0, calculationEngine_js_1.calculateFinancialHealthScore)(distressed);
            (0, vitest_1.expect)(res.score).toBeLessThan(40);
        });
    });
});
