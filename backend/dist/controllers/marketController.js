"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTrackedSymbols = getTrackedSymbols;
exports.getMarketHistory = getMarketHistory;
exports.getMarketAnalytics = getMarketAnalytics;
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const marketAnalytics_js_1 = require("../services/marketAnalytics.js");
async function getTrackedSymbols(_req, res, next) {
    try {
        const symbols = await prisma_js_1.default.marketData.groupBy({
            by: ["symbol", "companyName"],
            _count: { id: true },
            _max: { date: true },
            _min: { date: true },
        });
        const formatted = symbols.map((s) => ({
            symbol: s.symbol,
            companyName: s.companyName,
            dataPoints: s._count.id,
            startDate: s._min.date,
            endDate: s._max.date,
        }));
        res.json({ symbols: formatted });
    }
    catch (err) {
        next(err);
    }
}
async function getMarketHistory(req, res, next) {
    try {
        const symbol = req.params.symbol.toUpperCase();
        const { range } = req.query; // 1M, 6M, 1Y, 3Y, 5Y
        let dateFilter;
        const now = new Date();
        if (range === "1M") {
            dateFilter = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
        }
        else if (range === "6M") {
            dateFilter = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
        }
        else if (range === "1Y") {
            dateFilter = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
        }
        else if (range === "3Y") {
            dateFilter = new Date(now.getFullYear() - 3, now.getMonth(), now.getDate());
        }
        else if (range === "5Y") {
            dateFilter = new Date(now.getFullYear() - 5, now.getMonth(), now.getDate());
        }
        const history = await prisma_js_1.default.marketData.findMany({
            where: {
                symbol,
                ...(dateFilter && { date: { gte: dateFilter } }),
            },
            orderBy: { date: "asc" },
        });
        if (history.length === 0) {
            res.status(404).json({ error: `No market history found for symbol ${symbol}` });
            return;
        }
        const formatted = history.map((h) => ({
            id: h.id,
            symbol: h.symbol,
            companyName: h.companyName,
            date: h.date.toISOString().split("T")[0],
            openPrice: Number(h.openPrice),
            highPrice: Number(h.highPrice),
            lowPrice: Number(h.lowPrice),
            closePrice: Number(h.closePrice),
            volume: h.volume.toString(),
            source: h.source,
        }));
        res.json({
            symbol,
            companyName: history[0].companyName,
            range: range || "5Y",
            dataPoints: formatted.length,
            history: formatted,
        });
    }
    catch (err) {
        next(err);
    }
}
async function getMarketAnalytics(req, res, next) {
    try {
        const symbol = req.params.symbol.toUpperCase();
        const history = await prisma_js_1.default.marketData.findMany({
            where: { symbol },
            orderBy: { date: "asc" },
        });
        if (history.length === 0) {
            res.status(404).json({ error: `No market data available for symbol ${symbol}` });
            return;
        }
        const companyName = history[0].companyName;
        const pricePoints = history.map((h) => ({
            date: h.date,
            closePrice: Number(h.closePrice),
            openPrice: Number(h.openPrice),
            highPrice: Number(h.highPrice),
            lowPrice: Number(h.lowPrice),
            volume: h.volume,
        }));
        const analytics = (0, marketAnalytics_js_1.calculateStockAnalytics)(symbol, companyName, pricePoints);
        res.json({ analytics });
    }
    catch (err) {
        next(err);
    }
}
