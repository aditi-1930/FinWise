"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.assistantTools = void 0;
exports.executeToolCall = executeToolCall;
exports.runFallbackAssistant = runFallbackAssistant;
exports.processAssistantChat = processAssistantChat;
const sdk_1 = __importDefault(require("@anthropic-ai/sdk"));
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const calculationEngine_js_1 = require("./calculationEngine.js");
const marketAnalytics_js_1 = require("./marketAnalytics.js");
// Tool definitions for Anthropic API
exports.assistantTools = [
    {
        name: "get_financial_profile",
        description: "Fetch the user's current income, expenses, emergency fund, assets, liabilities, and risk profile.",
        input_schema: {
            type: "object",
            properties: {},
        },
    },
    {
        name: "calculate_emi_quote",
        description: "Calculate exact monthly EMI, total interest, and total payment for a given loan amount, annual interest rate, and tenure in months.",
        input_schema: {
            type: "object",
            properties: {
                principal: { type: "number", description: "Loan principal amount in INR" },
                annualRate: { type: "number", description: "Annual interest rate percentage e.g. 10.5" },
                tenureMonths: { type: "number", description: "Loan tenure in months e.g. 36" },
            },
            required: ["principal", "annualRate", "tenureMonths"],
        },
    },
    {
        name: "calculate_sip_projection",
        description: "Calculate deterministic future value of a monthly recurring SIP / savings contribution.",
        input_schema: {
            type: "object",
            properties: {
                monthlyAmount: { type: "number", description: "Monthly investment in INR" },
                annualReturnPct: { type: "number", description: "Expected annual return percentage e.g. 12" },
                months: { type: "number", description: "Horizon in months" },
                isGuaranteed: { type: "boolean", description: "Whether this is a guaranteed instrument (FD/PPF) or market-linked" },
            },
            required: ["monthlyAmount", "annualReturnPct", "months"],
        },
    },
    {
        name: "simulate_goal_scenarios",
        description: "Run EMI and SIP projections to compare buying now vs waiting for a goal.",
        input_schema: {
            type: "object",
            properties: {
                goalId: { type: "string", description: "ID of the goal to simulate" },
                waitMonths: { type: "number", description: "Months to wait and save before borrowing e.g. 6" },
                assumedReturnRate: { type: "number", description: "Expected return on savings during wait period" },
                loanInterestRate: { type: "number", description: "Expected loan interest rate" },
                loanTenureMonths: { type: "number", description: "Preferred loan tenure in months" },
            },
            required: ["goalId", "waitMonths"],
        },
    },
    {
        name: "compare_loan_products",
        description: "Search and compare real loan products from the catalog against the user's requested amount and tenure.",
        input_schema: {
            type: "object",
            properties: {
                productType: {
                    type: "string",
                    enum: ["EDUCATION_LOAN", "HOME_LOAN", "PERSONAL_LOAN", "VEHICLE_LOAN"],
                    description: "Type of loan",
                },
                amount: { type: "number", description: "Loan amount required" },
                tenureMonths: { type: "number", description: "Tenure in months" },
            },
            required: ["productType", "amount"],
        },
    },
    {
        name: "compare_insurance_products",
        description: "Compare verified health and life insurance policies from the catalog.",
        input_schema: {
            type: "object",
            properties: {
                productType: {
                    type: "string",
                    enum: ["HEALTH_INSURANCE", "LIFE_INSURANCE"],
                },
                coverageMin: { type: "number", description: "Minimum coverage required" },
            },
            required: ["productType"],
        },
    },
    {
        name: "get_market_analytics",
        description: "Retrieve historical analytics (volatility, max drawdown, moving averages) for a tracked stock/index.",
        input_schema: {
            type: "object",
            properties: {
                symbol: { type: "string", description: "Symbol name e.g. NIFTY50" },
            },
            required: ["symbol"],
        },
    },
];
async function executeToolCall(toolName, toolInput, userId) {
    switch (toolName) {
        case "get_financial_profile": {
            const profile = await prisma_js_1.default.financialProfile.findUnique({
                where: { userId },
                include: {
                    assets: true,
                    liabilities: { where: { status: "ACTIVE" } },
                    insurancePolicies: { where: { status: "ACTIVE" } },
                    riskProfile: true,
                },
            });
            if (!profile)
                return { error: "No financial profile found for user." };
            const totalAssets = profile.assets.reduce((sum, a) => sum + Number(a.currentValue), 0);
            const totalLiabilities = profile.liabilities.reduce((sum, l) => sum + Number(l.outstandingAmount), 0);
            const totalMonthlyEMI = profile.liabilities.reduce((sum, l) => sum + Number(l.monthlyEmi), 0);
            const health = (0, calculationEngine_js_1.calculateFinancialHealthScore)({
                monthlyIncome: Number(profile.monthlyIncome),
                monthlyExpenses: Number(profile.monthlyExpenses),
                totalMonthlyEMI,
                emergencyFund: Number(profile.emergencyFund),
                totalAssets,
                totalLiabilities,
                hasInsurance: profile.insurancePolicies.length > 0,
            });
            return {
                monthlyIncome: Number(profile.monthlyIncome),
                monthlyExpenses: Number(profile.monthlyExpenses),
                monthlySurplus: Math.max(0, Number(profile.monthlyIncome) - Number(profile.monthlyExpenses)),
                emergencyFund: Number(profile.emergencyFund),
                totalAssets: (0, calculationEngine_js_1.round2)(totalAssets),
                totalLiabilities: (0, calculationEngine_js_1.round2)(totalLiabilities),
                totalMonthlyEMI: (0, calculationEngine_js_1.round2)(totalMonthlyEMI),
                netWorth: (0, calculationEngine_js_1.round2)(totalAssets - totalLiabilities),
                riskCategory: profile.riskProfile?.category ?? "MODERATE",
                healthScore: health.score,
                healthMetrics: health.metrics,
            };
        }
        case "calculate_emi_quote": {
            const { principal, annualRate, tenureMonths } = toolInput;
            return (0, calculationEngine_js_1.calculateEMI)(principal, annualRate, tenureMonths);
        }
        case "calculate_sip_projection": {
            const { monthlyAmount, annualReturnPct, months, isGuaranteed } = toolInput;
            const fv = (0, calculationEngine_js_1.calculateSIPFutureValue)(monthlyAmount, annualReturnPct, months);
            const totalInvested = monthlyAmount * months;
            const gain = Math.max(0, fv - totalInvested);
            const guardrail = (0, calculationEngine_js_1.validateReturnAssumption)(months, annualReturnPct, isGuaranteed ? "GUARANTEED" : "MARKET_LINKED");
            return {
                monthlyAmount,
                annualReturnPct,
                months,
                futureValue: fv,
                totalInvested,
                gain: (0, calculationEngine_js_1.round2)(gain),
                assumptionType: guardrail.returnAssumptionType,
                disclaimer: guardrail.disclaimer,
            };
        }
        case "simulate_goal_scenarios": {
            const { goalId, waitMonths, assumedReturnRate, loanInterestRate, loanTenureMonths } = toolInput;
            const goal = await prisma_js_1.default.goal.findFirst({
                where: { id: parseInt(goalId, 10), userId },
                include: { contributions: true },
            });
            if (!goal)
                return { error: `Goal with ID ${goalId} not found` };
            const availableFunds = goal.contributions.reduce((s, c) => s + Number(c.amount), 0);
            const profile = await prisma_js_1.default.financialProfile.findUnique({ where: { userId } });
            const surplus = Math.max(0, Number(profile?.monthlyIncome ?? 0) - Number(profile?.monthlyExpenses ?? 0));
            const res = (0, calculationEngine_js_1.compareScenarios)({
                targetAmount: Number(goal.targetAmount),
                availableFunds,
                monthlyContribution: surplus > 0 ? surplus : 10000,
                assumedReturnRate: assumedReturnRate ?? 8,
                preferredTenureMonths: loanTenureMonths ?? 36,
                loanInterestRate: loanInterestRate ?? 10.5,
            }, waitMonths ?? 6);
            return res;
        }
        case "compare_loan_products": {
            const { productType, amount, tenureMonths } = toolInput;
            const tenure = tenureMonths ?? 36;
            const products = await prisma_js_1.default.financialProduct.findMany({
                where: { productType, active: true, loanDetails: { isNot: null } },
                include: { loanDetails: true },
            });
            return products.map((p) => {
                const loan = p.loanDetails;
                const minEmi = (0, calculationEngine_js_1.calculateEMI)(amount, Number(loan.interestRateMin), tenure);
                const maxEmi = (0, calculationEngine_js_1.calculateEMI)(amount, Number(loan.interestRateMax), tenure);
                return {
                    provider: p.providerName,
                    product: p.productName,
                    interestRateRange: `${loan.interestRateMin}% - ${loan.interestRateMax}%`,
                    minMonthlyEmi: minEmi.emi,
                    maxMonthlyEmi: maxEmi.emi,
                    maxTenureMonths: loan.maxTenureMonths,
                    processingFee: Number(loan.processingFee),
                    collateralRequired: loan.collateralRequired,
                    pros: loan.pros,
                    cons: loan.cons,
                    sourceUrl: p.sourceUrl,
                    verifiedDate: p.lastUpdatedAt.toISOString().split("T")[0],
                };
            });
        }
        case "compare_insurance_products": {
            const { productType, coverageMin } = toolInput;
            const products = await prisma_js_1.default.financialProduct.findMany({
                where: { productType, active: true, insuranceDetails: { isNot: null } },
                include: { insuranceDetails: true },
            });
            let filtered = products;
            if (coverageMin) {
                filtered = filtered.filter((p) => Number(p.insuranceDetails?.coverageAmount ?? 0) >= coverageMin);
            }
            return filtered.map((p) => {
                const ins = p.insuranceDetails;
                return {
                    provider: p.providerName,
                    product: p.productName,
                    coverageAmount: Number(ins.coverageAmount),
                    premiumFrequency: ins.premiumFrequency,
                    waitingPeriod: ins.waitingPeriod,
                    networkHospitals: ins.networkHospitals,
                    roomRentLimit: ins.roomRentLimit,
                    restorationBenefit: ins.restorationBenefit,
                    pros: ins.pros,
                    cons: ins.cons,
                    sourceUrl: p.sourceUrl,
                    verifiedDate: p.lastUpdatedAt.toISOString().split("T")[0],
                };
            });
        }
        case "get_market_analytics": {
            const { symbol } = toolInput;
            const history = await prisma_js_1.default.marketData.findMany({
                where: { symbol: symbol.toUpperCase() },
                orderBy: { date: "asc" },
            });
            if (history.length === 0)
                return { error: `No data for symbol ${symbol}` };
            return (0, marketAnalytics_js_1.calculateStockAnalytics)(symbol.toUpperCase(), history[0].companyName, history.map((h) => ({ date: h.date, closePrice: Number(h.closePrice) })));
        }
        default:
            return { error: `Unknown tool: ${toolName}` };
    }
}
/**
 * Fallback deterministic assistant when ANTHROPIC_API_KEY is not provided
 */
async function runFallbackAssistant(message, userId) {
    const lower = message.toLowerCase();
    const toolCallsUsed = [];
    if (lower.includes("health") || lower.includes("score") || lower.includes("profile") || lower.includes("net worth")) {
        toolCallsUsed.push("get_financial_profile");
        const profile = await executeToolCall("get_financial_profile", {}, userId);
        return {
            reply: `### Financial Health Summary\n\n- **Health Score**: **${profile.healthScore}/100**\n- **Monthly Income**: ₹${profile.monthlyIncome?.toLocaleString("en-IN")}\n- **Monthly Expenses**: ₹${profile.monthlyExpenses?.toLocaleString("en-IN")}\n- **Monthly Surplus**: ₹${profile.monthlySurplus?.toLocaleString("en-IN")}\n- **Net Worth**: ₹${profile.netWorth?.toLocaleString("en-IN")}\n- **Emergency Fund**: ₹${profile.emergencyFund?.toLocaleString("en-IN")} (~${profile.healthMetrics?.emergencyFundMonths} months coverage)\n- **Active EMI Load**: ₹${profile.totalMonthlyEMI?.toLocaleString("en-IN")}/month\n\n**Tradeoff Advice**: ${profile.healthMetrics?.savingsRatePct < 20 ? "Your savings rate is below the recommended 20%. Prioritize curtailing discretionary expenses." : "You have a solid savings rate! Direct excess monthly cash flow toward high-priority financial goals."}`,
            toolCallsUsed,
        };
    }
    if (lower.includes("loan") || lower.includes("borrow") || lower.includes("rate") || lower.includes("bank")) {
        let type = "PERSONAL_LOAN";
        if (lower.includes("education") || lower.includes("college") || lower.includes("course"))
            type = "EDUCATION_LOAN";
        else if (lower.includes("home") || lower.includes("house"))
            type = "HOME_LOAN";
        else if (lower.includes("vehicle") || lower.includes("car") || lower.includes("bike"))
            type = "VEHICLE_LOAN";
        toolCallsUsed.push("compare_loan_products");
        const amountMatch = message.match(/(\d+[\d,]*(\.\d+)?)\s*(lakh|lakhs|k|lac|cr)?/i);
        let amount = 500000;
        if (amountMatch) {
            const num = parseFloat(amountMatch[1].replace(/,/g, ""));
            const unit = amountMatch[3]?.toLowerCase();
            if (unit === "lakh" || unit === "lakhs" || unit === "lac")
                amount = num * 100000;
            else if (unit === "k")
                amount = num * 1000;
            else if (unit === "cr")
                amount = num * 10000000;
            else if (num < 100)
                amount = num * 100000;
            else
                amount = num;
        }
        const loans = await executeToolCall("compare_loan_products", { productType: type, amount, tenureMonths: 36 }, userId);
        const topLoans = loans.slice(0, 3);
        const listStr = topLoans
            .map((l) => `- **${l.provider} (${l.product})**: ${l.interestRateRange} (Estimated EMI: ₹${l.minMonthlyEmi.toLocaleString("en-IN")} - ₹${l.maxMonthlyEmi.toLocaleString("en-IN")}/mo)\n  - *Pros*: ${l.pros}\n  - *Cons*: ${l.cons}\n  - *Verified*: ${l.verifiedDate} ([Source](${l.sourceUrl}))`)
            .join("\n\n");
        return {
            reply: `### Verified ${type.replace("_", " ")} Options for ₹${amount.toLocaleString("en-IN")} (36 Months Tenure)\n\n${listStr}\n\n*Would you like to simulate saving for a few months to reduce your loan principal and save on interest?*`,
            toolCallsUsed,
        };
    }
    if (lower.includes("wait") || lower.includes("buy now") || lower.includes("afford") || lower.includes("car") || lower.includes("goal")) {
        const goals = await prisma_js_1.default.goal.findMany({ where: { userId, status: "ACTIVE" } });
        if (goals.length > 0) {
            toolCallsUsed.push("simulate_goal_scenarios");
            const goal = goals[0];
            const sim = await executeToolCall("simulate_goal_scenarios", { goalId: goal.id.toString(), waitMonths: 6, assumedReturnRate: 8, loanInterestRate: 10.5, loanTenureMonths: 36 }, userId);
            return {
                reply: `### Goal Simulation: ${goal.name} (Target: ₹${Number(goal.targetAmount).toLocaleString("en-IN")})\n\n- **Buy Now Option**:\n  - Loan Required: ₹${sim.buyNow.loanAmount.toLocaleString("en-IN")}\n  - Monthly EMI: ₹${sim.buyNow.emi.toLocaleString("en-IN")}/mo (36 months @ 10.5%)\n  - Total Interest: ₹${sim.buyNow.totalInterest.toLocaleString("en-IN")}\n  - Net Cost: ₹${sim.buyNow.netCost.toLocaleString("en-IN")}\n\n- **Wait 6 Months Option** (Saving ₹${sim.waitLater.monthlyContribution.toLocaleString("en-IN")}/mo @ 8% return):\n  - Accumulated Savings: ₹${sim.waitLater.projectedSavings.toLocaleString("en-IN")} (Gain: ₹${sim.waitLater.investmentGain.toLocaleString("en-IN")})\n  - Reduced Loan: ₹${sim.waitLater.loanAmount.toLocaleString("en-IN")}\n  - Monthly EMI: ₹${sim.waitLater.emi.toLocaleString("en-IN")}/mo\n  - Net Cost: ₹${sim.waitLater.netCost.toLocaleString("en-IN")}\n\n**Tradeoff Verdict**: ${sim.comparison.tradeoffSummary}\n\n*Would you like to adjust the waiting period or explore specific bank loan rates?*`,
                toolCallsUsed,
            };
        }
    }
    // Default helpful response with profile
    toolCallsUsed.push("get_financial_profile");
    const profile = await executeToolCall("get_financial_profile", {}, userId);
    return {
        reply: `Hello! I am your FinWise AI Assistant. All financial figures I provide are computed by our deterministic calculation engine — never hallucinated.\n\nYour current health score is **${profile.healthScore}/100** with a monthly surplus of **₹${profile.monthlySurplus?.toLocaleString("en-IN")}**.\n\nHow can I help you today? You can ask me:\n- *"Can I afford buying a car for ₹10 Lakhs or should I wait 6 months?"*\n- *"Compare education loan options for ₹8 Lakhs."*\n- *"What is my financial health score and how do I improve it?"*\n- *"Calculate my EMI for a ₹15 Lakh home loan at 8.75% for 15 years."*`,
        toolCallsUsed,
    };
}
async function processAssistantChat(message, userId, conversationHistory = []) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey.trim() === "" || apiKey === "your_anthropic_api_key_here") {
        return runFallbackAssistant(message, userId);
    }
    const anthropic = new sdk_1.default({ apiKey });
    const systemPrompt = `You are FinWise's AI Financial Assistant.
CRITICAL SYSTEM RULES:
1. NEVER compute numbers, interest, EMIs, or investment projections yourself. You MUST ALWAYS call a tool to obtain exact numbers.
2. Only reference real products returned by 'compare_loan_products' or 'compare_insurance_products'. NEVER fabricate bank names, rates, or features.
3. Always distinguish guaranteed vs market-linked projections (tag anything with expected returns on <12m horizons as market-linked with risk disclaimer).
4. Present multiple options with clear tradeoffs rather than a single directive ("you must do X"). Frame choices clearly and conclude with an engaging question.
5. Currency is Indian Rupees (₹). Format all amounts clearly (e.g. ₹10,00,000).`;
    const toolCallsUsed = [];
    const messages = [
        ...conversationHistory,
        { role: "user", content: message },
    ];
    try {
        let response = await anthropic.messages.create({
            model: "claude-3-5-sonnet-20241022",
            max_tokens: 1500,
            system: systemPrompt,
            tools: exports.assistantTools,
            messages,
        });
        while (response.stop_reason === "tool_use") {
            const toolUseBlock = response.content.find((c) => c.type === "tool_use");
            if (!toolUseBlock)
                break;
            toolCallsUsed.push(toolUseBlock.name);
            const toolResult = await executeToolCall(toolUseBlock.name, toolUseBlock.input, userId);
            messages.push({
                role: "assistant",
                content: response.content,
            });
            messages.push({
                role: "user",
                content: [
                    {
                        type: "tool_result",
                        tool_use_id: toolUseBlock.id,
                        content: JSON.stringify(toolResult),
                    },
                ],
            });
            response = await anthropic.messages.create({
                model: "claude-3-5-sonnet-20241022",
                max_tokens: 1500,
                system: systemPrompt,
                tools: exports.assistantTools,
                messages,
            });
        }
        const textBlock = response.content.find((c) => c.type === "text");
        return {
            reply: textBlock?.text || "I have analyzed your request based on our verified calculation engine.",
            toolCallsUsed,
        };
    }
    catch (err) {
        console.warn("[Anthropic API error, using deterministic fallback]:", err.message);
        return runFallbackAssistant(message, userId);
    }
}
