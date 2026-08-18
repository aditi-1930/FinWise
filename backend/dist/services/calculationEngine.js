"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.round2 = round2;
exports.clamp = clamp;
exports.calculateEMI = calculateEMI;
exports.calculateSIPFutureValue = calculateSIPFutureValue;
exports.validateReturnAssumption = validateReturnAssumption;
exports.compareScenarios = compareScenarios;
exports.calculateFinancialHealthScore = calculateFinancialHealthScore;
function round2(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
}
function clamp(min, max, value) {
    return Math.min(max, Math.max(min, value));
}
/**
 * 4.1 EMI (reducing balance)
 * EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
 */
function calculateEMI(principal, annualRate, tenureMonths) {
    if (principal <= 0 || tenureMonths <= 0) {
        return { emi: 0, totalInterest: 0, totalPayment: 0 };
    }
    const r = annualRate / 12 / 100;
    if (r === 0) {
        const emi = principal / tenureMonths;
        return {
            emi: round2(emi),
            totalInterest: 0,
            totalPayment: round2(principal),
        };
    }
    const factor = Math.pow(1 + r, tenureMonths);
    const emi = (principal * r * factor) / (factor - 1);
    const totalPayment = emi * tenureMonths;
    const totalInterest = Math.max(0, totalPayment - principal);
    return {
        emi: round2(emi),
        totalInterest: round2(totalInterest),
        totalPayment: round2(totalPayment),
    };
}
/**
 * 4.2 Future value of a monthly SIP / recurring contribution
 * FV = P × [((1 + r)^n − 1) / r] × (1 + r)
 */
function calculateSIPFutureValue(monthlyAmount, annualReturnPct, months) {
    if (monthlyAmount <= 0 || months <= 0) {
        return 0;
    }
    const r = annualReturnPct / 12 / 100;
    if (r === 0) {
        return round2(monthlyAmount * months);
    }
    const fv = monthlyAmount * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
    return round2(fv);
}
/**
 * Guardrail check for SIP assumptions
 */
function validateReturnAssumption(months, returnRate, userSpecifiedType) {
    const isShortHorizon = months < 12;
    const isMarketLinked = isShortHorizon && returnRate > 0;
    const assumptionType = isMarketLinked ? "MARKET_LINKED" : (userSpecifiedType === "GUARANTEED" ? "GUARANTEED" : "MARKET_LINKED");
    let disclaimer = null;
    if (isMarketLinked) {
        disclaimer = "Short-term projections (< 12 months) with non-zero returns are subject to market fluctuations and are not guaranteed.";
    }
    return {
        returnAssumptionType: assumptionType,
        disclaimer,
    };
}
/**
 * 4.3 Scenario comparison (the "Buy Now vs Wait" logic)
 */
function compareScenarios(goal, waitMonths) {
    const buyNowLoanAmount = Math.max(0, goal.targetAmount - goal.availableFunds);
    const buyNowEmiCalc = calculateEMI(buyNowLoanAmount, goal.loanInterestRate, goal.preferredTenureMonths);
    const buyNow = {
        scenarioName: "Buy Now",
        downPayment: round2(goal.availableFunds),
        loanAmount: round2(buyNowLoanAmount),
        monthlyContribution: 0,
        waitMonths: 0,
        ...buyNowEmiCalc,
        netCost: round2(buyNowLoanAmount + buyNowEmiCalc.totalInterest),
    };
    const projectedSavings = calculateSIPFutureValue(goal.monthlyContribution, goal.assumedReturnRate, waitMonths);
    const totalPrincipalInvested = goal.monthlyContribution * waitMonths;
    const investmentGain = Math.max(0, projectedSavings - totalPrincipalInvested);
    const futureAvailableFunds = goal.availableFunds + projectedSavings;
    const futureLoanAmount = Math.max(0, goal.targetAmount - futureAvailableFunds);
    const waitLaterEmiCalc = calculateEMI(futureLoanAmount, goal.loanInterestRate, goal.preferredTenureMonths);
    const waitLater = {
        scenarioName: `Wait ${waitMonths} Months`,
        downPayment: round2(futureAvailableFunds),
        loanAmount: round2(futureLoanAmount),
        monthlyContribution: round2(goal.monthlyContribution),
        waitMonths,
        projectedSavings: round2(projectedSavings),
        totalPrincipalInvested: round2(totalPrincipalInvested),
        investmentGain: round2(investmentGain),
        ...waitLaterEmiCalc,
        netCost: round2(futureLoanAmount + waitLaterEmiCalc.totalInterest - investmentGain),
    };
    const savingsIfWait = round2(buyNow.netCost - waitLater.netCost);
    const emiDifference = round2(buyNow.emi - waitLater.emi);
    const cheapestOption = savingsIfWait > 0 ? "waitLater" : "buyNow";
    let tradeoffSummary;
    if (savingsIfWait > 0) {
        tradeoffSummary = `Waiting ${waitMonths} months and saving ₹${goal.monthlyContribution.toLocaleString('en-IN')}/mo creates ₹${round2(projectedSavings).toLocaleString('en-IN')} in corpus, reducing your loan principal from ₹${buyNowLoanAmount.toLocaleString('en-IN')} to ₹${futureLoanAmount.toLocaleString('en-IN')}. This saves ₹${savingsIfWait.toLocaleString('en-IN')} in total net costs and lowers your EMI by ₹${emiDifference.toLocaleString('en-IN')}/mo.`;
    }
    else {
        tradeoffSummary = `Buying now requires a loan of ₹${buyNowLoanAmount.toLocaleString('en-IN')} with an EMI of ₹${buyNow.emi.toLocaleString('en-IN')}. Waiting ${waitMonths} months yields modest savings given the contribution size and tenure.`;
    }
    return {
        buyNow,
        waitLater,
        comparison: {
            cheapestOption,
            savingsIfWait,
            emiDifference,
            tradeoffSummary,
        },
    };
}
/**
 * 4.4 Financial health score (simple weighted formula)
 * score = clamp(0, 100,
 *     30 × (savingsRate)              // savingsRate = (income - expenses) / income
 *   + 25 × (1 - debtToIncomeRatio)    // debtToIncomeRatio = totalEMI / monthlyIncome
 *   + 20 × (emergencyFundMonthsCovered / 6)   // capped at 1
 *   + 15 × (assetsToLiabilitiesRatio capped at 1)
 *   + 10 × (hasInsuranceCoverage ? 1 : 0)
 * )
 */
function calculateFinancialHealthScore(factors) {
    const { monthlyIncome, monthlyExpenses, totalMonthlyEMI, emergencyFund, totalAssets, totalLiabilities, hasInsurance, } = factors;
    // 1. Savings Rate Score (0 - 30)
    const monthlySavings = Math.max(0, monthlyIncome - monthlyExpenses);
    const savingsRate = monthlyIncome > 0 ? clamp(0, 1, monthlySavings / monthlyIncome) : 0;
    const savingsScore = round2(30 * savingsRate);
    // 2. Debt to Income Score (0 - 25)
    const debtToIncomeRatio = monthlyIncome > 0 ? totalMonthlyEMI / monthlyIncome : (totalMonthlyEMI > 0 ? 1 : 0);
    const debtScore = round2(25 * clamp(0, 1, 1 - debtToIncomeRatio));
    // 3. Emergency Fund Score (0 - 20)
    const emergencyMonths = monthlyExpenses > 0 ? emergencyFund / monthlyExpenses : 0;
    const emergencyScore = round2(20 * clamp(0, 1, emergencyMonths / 6));
    // 4. Asset to Liability Score (0 - 15)
    let assetLiabilityRatio = 1;
    if (totalLiabilities > 0) {
        assetLiabilityRatio = totalAssets / totalLiabilities;
    }
    else if (totalAssets === 0) {
        assetLiabilityRatio = 0.5;
    }
    const assetLiabilityScore = round2(15 * clamp(0, 1, assetLiabilityRatio));
    // 5. Insurance Score (0 - 10)
    const insuranceScore = hasInsurance ? 10 : 0;
    const totalScore = round2(clamp(0, 100, savingsScore + debtScore + emergencyScore + assetLiabilityScore + insuranceScore));
    return {
        score: totalScore,
        breakdown: {
            savingsScore,
            debtScore,
            emergencyScore,
            assetLiabilityScore,
            insuranceScore,
        },
        metrics: {
            savingsRatePct: round2(savingsRate * 100),
            debtToIncomePct: round2(debtToIncomeRatio * 100),
            emergencyFundMonths: round2(emergencyMonths),
            assetsToLiabilitiesRatio: round2(assetLiabilityRatio),
            netWorth: round2(totalAssets - totalLiabilities),
        },
    };
}
