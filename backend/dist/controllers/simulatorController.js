"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.simulateGoalScenarios = simulateGoalScenarios;
const zod_1 = require("zod");
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const calculationEngine_js_1 = require("../services/calculationEngine.js");
const simulateScenariosSchema = zod_1.z.object({
    scenarios: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string().min(1),
        waitMonths: zod_1.z.number().int().min(0).max(120),
        loanInterestRate: zod_1.z.number().min(0).max(100),
        loanTenureMonths: zod_1.z.number().int().min(1).max(360),
        assumedReturnRate: zod_1.z.number().min(0).max(100).optional().default(0),
        returnAssumptionType: zod_1.z.enum(["GUARANTEED", "MARKET_LINKED"]).optional(),
        monthlyContribution: zod_1.z.number().min(0).optional(),
    })).min(1, "At least one scenario required"),
});
async function simulateGoalScenarios(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const goalId = parseInt(req.params.id, 10);
        const { scenarios } = simulateScenariosSchema.parse(req.body);
        const goal = await prisma_js_1.default.goal.findFirst({
            where: { id: goalId, userId },
            include: { contributions: true },
        });
        if (!goal) {
            res.status(404).json({ error: "Goal not found" });
            return;
        }
        const currentSavedAmount = goal.contributions.reduce((sum, c) => sum + Number(c.amount), 0);
        const targetAmount = Number(goal.targetAmount);
        // Fetch user surplus from profile if monthlyContribution not provided
        const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
        const monthlyIncome = Number(profile?.monthlyIncome ?? 0);
        const monthlyExpenses = Number(profile?.monthlyExpenses ?? 0);
        const defaultMonthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);
        // Mark previous scenarios for this goal as stale
        await prisma_js_1.default.goalScenario.updateMany({
            where: { goalId, isStale: false },
            data: { isStale: true },
        });
        const calculatedScenarios = [];
        let primaryDisclaimer = null;
        for (const item of scenarios) {
            const waitMonths = item.waitMonths;
            const monthlyContribution = item.monthlyContribution !== undefined
                ? item.monthlyContribution
                : (defaultMonthlySavings > 0 ? defaultMonthlySavings : 10000);
            const assumedRate = item.assumedReturnRate ?? 0;
            const { returnAssumptionType, disclaimer } = (0, calculationEngine_js_1.validateReturnAssumption)(waitMonths, assumedRate, item.returnAssumptionType);
            if (disclaimer && !primaryDisclaimer) {
                primaryDisclaimer = disclaimer;
            }
            // SIP / Savings during wait period
            const projectedSavings = (0, calculationEngine_js_1.calculateSIPFutureValue)(monthlyContribution, assumedRate, waitMonths);
            const totalContributionInvested = monthlyContribution * waitMonths;
            const investmentGain = Math.max(0, projectedSavings - totalContributionInvested);
            // Available funds when taking loan
            const availableFunds = currentSavedAmount + (waitMonths > 0 ? projectedSavings : 0);
            const loanAmount = Math.max(0, targetAmount - availableFunds);
            // Loan EMI calculation
            const emiCalc = (0, calculationEngine_js_1.calculateEMI)(loanAmount, item.loanInterestRate, item.loanTenureMonths);
            const totalCost = (0, calculationEngine_js_1.round2)(loanAmount + emiCalc.totalInterest - (waitMonths > 0 ? investmentGain : 0));
            // Persist Scenario
            const savedScenario = await prisma_js_1.default.goalScenario.create({
                data: {
                    goalId,
                    scenarioName: item.name,
                    monthsToGoal: waitMonths,
                    initialAmount: currentSavedAmount,
                    monthlyContribution: monthlyContribution,
                    investmentAmount: totalContributionInvested,
                    expectedReturnRate: assumedRate,
                    returnAssumptionType,
                    loanAmount: (0, calculationEngine_js_1.round2)(loanAmount),
                    loanInterestRate: item.loanInterestRate,
                    loanTenureMonths: item.loanTenureMonths,
                    emi: emiCalc.emi,
                    totalInterest: emiCalc.totalInterest,
                    projectedValue: (0, calculationEngine_js_1.round2)(availableFunds),
                    totalCost,
                    isStale: false,
                },
            });
            calculatedScenarios.push({
                ...savedScenario,
                investmentGain: (0, calculationEngine_js_1.round2)(investmentGain),
                projectedSavings: (0, calculationEngine_js_1.round2)(projectedSavings),
            });
        }
        // Build comparison if at least 2 scenarios exist
        let comparison = null;
        if (calculatedScenarios.length >= 2) {
            const buyNow = calculatedScenarios.find((s) => s.monthsToGoal === 0) || calculatedScenarios[0];
            const waitLater = calculatedScenarios.find((s) => s.monthsToGoal > 0) || calculatedScenarios[1];
            const savingsIfWait = (0, calculationEngine_js_1.round2)(Number(buyNow.totalCost) - Number(waitLater.totalCost));
            const emiDifference = (0, calculationEngine_js_1.round2)(Number(buyNow.emi) - Number(waitLater.emi));
            const cheapestOption = savingsIfWait > 0 ? waitLater.scenarioName : buyNow.scenarioName;
            let tradeoffSummary = "";
            if (savingsIfWait > 0) {
                tradeoffSummary = `Choosing "${waitLater.scenarioName}" saves ₹${savingsIfWait.toLocaleString("en-IN")} in total net outlay and cuts your EMI by ₹${emiDifference.toLocaleString("en-IN")}/mo compared to "${buyNow.scenarioName}".`;
            }
            else {
                tradeoffSummary = `"${buyNow.scenarioName}" gives immediate ownership with an EMI of ₹${Number(buyNow.emi).toLocaleString("en-IN")}/mo.`;
            }
            comparison = {
                cheapestOption,
                savingsIfWait,
                emiDifference,
                tradeoffSummary,
                disclaimer: primaryDisclaimer,
            };
        }
        res.json({
            scenarios: calculatedScenarios,
            comparison,
            goal: {
                id: goal.id,
                name: goal.name,
                targetAmount,
                currentSavedAmount: (0, calculationEngine_js_1.round2)(currentSavedAmount),
            },
        });
    }
    catch (err) {
        next(err);
    }
}
