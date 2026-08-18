import { Response, NextFunction } from "express";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { AuthenticatedRequest } from "../types/index.js";
import {
  calculateEMI,
  calculateSIPFutureValue,
  validateReturnAssumption,
  round2,
} from "../services/calculationEngine.js";

const simulateScenariosSchema = z.object({
  scenarios: z.array(
    z.object({
      name: z.string().min(1),
      waitMonths: z.number().int().min(0).max(120),
      loanInterestRate: z.number().min(0).max(100),
      loanTenureMonths: z.number().int().min(1).max(360),
      assumedReturnRate: z.number().min(0).max(100).optional().default(0),
      returnAssumptionType: z.enum(["GUARANTEED", "MARKET_LINKED"]).optional(),
      monthlyContribution: z.number().min(0).optional(),
    })
  ).min(1, "At least one scenario required"),
});

export async function simulateGoalScenarios(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const goalId = parseInt(req.params.id, 10);
    const { scenarios } = simulateScenariosSchema.parse(req.body);

    const goal = await prisma.goal.findFirst({
      where: { id: goalId, userId },
      include: { contributions: true },
    });

    if (!goal) {
      res.status(404).json({ error: "Goal not found" });
      return;
    }

    const currentSavedAmount = goal.contributions.reduce(
      (sum, c) => sum + Number(c.amount),
      0
    );
    const targetAmount = Number(goal.targetAmount);

    // Fetch user surplus from profile if monthlyContribution not provided
    const profile = await prisma.financialProfile.findUnique({ where: { userId } });
    const monthlyIncome = Number(profile?.monthlyIncome ?? 0);
    const monthlyExpenses = Number(profile?.monthlyExpenses ?? 0);
    const defaultMonthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);

    // Mark previous scenarios for this goal as stale
    await prisma.goalScenario.updateMany({
      where: { goalId, isStale: false },
      data: { isStale: true },
    });

    const calculatedScenarios = [];
    let primaryDisclaimer: string | null = null;

    for (const item of scenarios) {
      const waitMonths = item.waitMonths;
      const monthlyContribution = item.monthlyContribution !== undefined
        ? item.monthlyContribution
        : (defaultMonthlySavings > 0 ? defaultMonthlySavings : 10000);
      
      const assumedRate = item.assumedReturnRate ?? 0;
      const { returnAssumptionType, disclaimer } = validateReturnAssumption(
        waitMonths,
        assumedRate,
        item.returnAssumptionType
      );

      if (disclaimer && !primaryDisclaimer) {
        primaryDisclaimer = disclaimer;
      }

      // SIP / Savings during wait period
      const projectedSavings = calculateSIPFutureValue(monthlyContribution, assumedRate, waitMonths);
      const totalContributionInvested = monthlyContribution * waitMonths;
      const investmentGain = Math.max(0, projectedSavings - totalContributionInvested);

      // Available funds when taking loan
      const availableFunds = currentSavedAmount + (waitMonths > 0 ? projectedSavings : 0);
      const loanAmount = Math.max(0, targetAmount - availableFunds);

      // Loan EMI calculation
      const emiCalc = calculateEMI(loanAmount, item.loanInterestRate, item.loanTenureMonths);
      const totalCost = round2(loanAmount + emiCalc.totalInterest - (waitMonths > 0 ? investmentGain : 0));

      // Persist Scenario
      const savedScenario = await prisma.goalScenario.create({
        data: {
          goalId,
          scenarioName: item.name,
          monthsToGoal: waitMonths,
          initialAmount: currentSavedAmount,
          monthlyContribution: monthlyContribution,
          investmentAmount: totalContributionInvested,
          expectedReturnRate: assumedRate,
          returnAssumptionType,
          loanAmount: round2(loanAmount),
          loanInterestRate: item.loanInterestRate,
          loanTenureMonths: item.loanTenureMonths,
          emi: emiCalc.emi,
          totalInterest: emiCalc.totalInterest,
          projectedValue: round2(availableFunds),
          totalCost,
          isStale: false,
        },
      });

      calculatedScenarios.push({
        ...savedScenario,
        investmentGain: round2(investmentGain),
        projectedSavings: round2(projectedSavings),
      });
    }

    // Build comparison if at least 2 scenarios exist
    let comparison = null;
    if (calculatedScenarios.length >= 2) {
      const buyNow = calculatedScenarios.find((s) => s.monthsToGoal === 0) || calculatedScenarios[0];
      const waitLater = calculatedScenarios.find((s) => s.monthsToGoal > 0) || calculatedScenarios[1];

      const savingsIfWait = round2(Number(buyNow.totalCost) - Number(waitLater.totalCost));
      const emiDifference = round2(Number(buyNow.emi) - Number(waitLater.emi));
      const cheapestOption = savingsIfWait > 0 ? waitLater.scenarioName : buyNow.scenarioName;

      let tradeoffSummary = "";
      if (savingsIfWait > 0) {
        tradeoffSummary = `Choosing "${waitLater.scenarioName}" saves ₹${savingsIfWait.toLocaleString("en-IN")} in total net outlay and cuts your EMI by ₹${emiDifference.toLocaleString("en-IN")}/mo compared to "${buyNow.scenarioName}".`;
      } else {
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
        currentSavedAmount: round2(currentSavedAmount),
      },
    });
  } catch (err) {
    next(err);
  }
}