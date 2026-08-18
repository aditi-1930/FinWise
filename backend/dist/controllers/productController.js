"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLoanProducts = getLoanProducts;
exports.getInsuranceProducts = getInsuranceProducts;
exports.getProductById = getProductById;
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const calculationEngine_js_1 = require("../services/calculationEngine.js");
async function getLoanProducts(req, res, next) {
    try {
        const { type, amount, tenureMonths } = req.query;
        const parsedAmount = amount ? Number(amount) : 500000;
        const parsedTenure = tenureMonths ? Number(tenureMonths) : 36;
        const whereClause = {
            active: true,
            loanDetails: { isNot: null },
        };
        if (type) {
            whereClause.productType = type;
        }
        const products = await prisma_js_1.default.financialProduct.findMany({
            where: whereClause,
            include: { loanDetails: true },
            orderBy: { lastUpdatedAt: "desc" },
        });
        const enriched = products.map((p) => {
            const loan = p.loanDetails;
            const minRate = Number(loan.interestRateMin);
            const maxRate = Number(loan.interestRateMax);
            const minEmi = (0, calculationEngine_js_1.calculateEMI)(parsedAmount, minRate, parsedTenure);
            const maxEmi = (0, calculationEngine_js_1.calculateEMI)(parsedAmount, maxRate, parsedTenure);
            return {
                id: p.id,
                providerName: p.providerName,
                productName: p.productName,
                productType: p.productType,
                description: p.description,
                sourceUrl: p.sourceUrl,
                lastUpdatedAt: p.lastUpdatedAt,
                interestRateMin: minRate,
                interestRateMax: maxRate,
                maxTenureMonths: loan.maxTenureMonths,
                processingFee: Number(loan.processingFee),
                minimumAmount: Number(loan.minimumAmount),
                maximumAmount: Number(loan.maximumAmount),
                collateralRequired: loan.collateralRequired,
                eligibility: loan.eligibility,
                pros: loan.pros,
                cons: loan.cons,
                simulatedQuote: {
                    loanAmount: parsedAmount,
                    tenureMonths: parsedTenure,
                    minMonthlyEmi: minEmi.emi,
                    maxMonthlyEmi: maxEmi.emi,
                    minTotalInterest: minEmi.totalInterest,
                    maxTotalInterest: maxEmi.totalInterest,
                },
            };
        });
        res.json({
            products: enriched,
            query: {
                type: type || "ALL",
                amount: parsedAmount,
                tenureMonths: parsedTenure,
            },
        });
    }
    catch (err) {
        next(err);
    }
}
async function getInsuranceProducts(req, res, next) {
    try {
        const { type, coverageMin } = req.query;
        const whereClause = {
            active: true,
            insuranceDetails: { isNot: null },
        };
        if (type) {
            whereClause.productType = type;
        }
        const products = await prisma_js_1.default.financialProduct.findMany({
            where: whereClause,
            include: { insuranceDetails: true },
            orderBy: { lastUpdatedAt: "desc" },
        });
        let filtered = products;
        if (coverageMin) {
            const minCov = Number(coverageMin);
            filtered = filtered.filter((p) => Number(p.insuranceDetails?.coverageAmount ?? 0) >= minCov);
        }
        const formatted = filtered.map((p) => {
            const ins = p.insuranceDetails;
            return {
                id: p.id,
                providerName: p.providerName,
                productName: p.productName,
                productType: p.productType,
                description: p.description,
                sourceUrl: p.sourceUrl,
                lastUpdatedAt: p.lastUpdatedAt,
                coverageAmount: Number(ins.coverageAmount),
                premiumFrequency: ins.premiumFrequency,
                waitingPeriod: ins.waitingPeriod,
                networkHospitals: ins.networkHospitals,
                roomRentLimit: ins.roomRentLimit,
                restorationBenefit: ins.restorationBenefit,
                pros: ins.pros,
                cons: ins.cons,
            };
        });
        res.json({
            products: formatted,
            query: {
                type: type || "ALL",
                coverageMin: coverageMin ? Number(coverageMin) : undefined,
            },
        });
    }
    catch (err) {
        next(err);
    }
}
async function getProductById(req, res, next) {
    try {
        const productId = parseInt(req.params.id, 10);
        const product = await prisma_js_1.default.financialProduct.findUnique({
            where: { id: productId },
            include: { loanDetails: true, insuranceDetails: true },
        });
        if (!product) {
            res.status(404).json({ error: "Product not found" });
            return;
        }
        res.json({ product });
    }
    catch (err) {
        next(err);
    }
}
