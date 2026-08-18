"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.refresh = refresh;
exports.getMe = getMe;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const prisma_js_1 = __importDefault(require("../config/prisma.js"));
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "finwise_access_jwt_secret_key_2026_super_secure";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "finwise_refresh_jwt_secret_key_2026_super_secure";
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2, "Name must be at least 2 characters"),
    email: zod_1.z.string().email("Invalid email address"),
    password: zod_1.z.string().min(6, "Password must be at least 6 characters"),
    phone: zod_1.z.string().optional(),
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string(),
});
function generateTokens(payload) {
    const accessToken = jsonwebtoken_1.default.sign(payload, JWT_ACCESS_SECRET, { expiresIn: "15m" });
    const refreshToken = jsonwebtoken_1.default.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "7d" });
    return { accessToken, refreshToken };
}
async function register(req, res, next) {
    try {
        const { name, email, password, phone } = registerSchema.parse(req.body);
        const existing = await prisma_js_1.default.user.findUnique({ where: { email: email.toLowerCase() } });
        if (existing) {
            res.status(409).json({ error: "An account with this email already exists" });
            return;
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        const user = await prisma_js_1.default.user.create({
            data: {
                name,
                email: email.toLowerCase(),
                passwordHash,
                phone,
                profile: {
                    create: {
                        monthlyIncome: 0,
                        annualIncome: 0,
                        monthlyExpenses: 0,
                        emergencyFund: 0,
                        profileCompleted: false,
                    },
                },
                notifications: {
                    create: {
                        type: "WELCOME",
                        title: "Welcome to FinWise!",
                        message: "Complete your Financial Profile to unlock health scoring, customized loan simulators, and goal projections.",
                    },
                },
            },
            include: {
                profile: true,
            },
        });
        const tokenPayload = {
            userId: user.id.toString(),
            email: user.email,
            name: user.name,
        };
        const tokens = generateTokens(tokenPayload);
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                profileCompleted: user.profile?.profileCompleted ?? false,
            },
            ...tokens,
        });
    }
    catch (err) {
        next(err);
    }
}
async function login(req, res, next) {
    try {
        const { email, password } = loginSchema.parse(req.body);
        const user = await prisma_js_1.default.user.findUnique({
            where: { email: email.toLowerCase() },
            include: { profile: true },
        });
        if (!user) {
            res.status(401).json({ error: "Invalid email or password" });
            return;
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            res.status(401).json({ error: "Invalid email or password" });
            return;
        }
        await prisma_js_1.default.user.update({
            where: { id: user.id },
            data: { lastLoginAt: new Date() },
        });
        const tokenPayload = {
            userId: user.id.toString(),
            email: user.email,
            name: user.name,
        };
        const tokens = generateTokens(tokenPayload);
        res.json({
            message: "Login successful",
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                profileCompleted: user.profile?.profileCompleted ?? false,
            },
            ...tokens,
        });
    }
    catch (err) {
        next(err);
    }
}
async function refresh(req, res, next) {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json({ error: "Refresh token required" });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(refreshToken, JWT_REFRESH_SECRET);
        const tokenPayload = {
            userId: decoded.userId,
            email: decoded.email,
            name: decoded.name,
        };
        const accessToken = jsonwebtoken_1.default.sign(tokenPayload, JWT_ACCESS_SECRET, { expiresIn: "15m" });
        res.json({ accessToken });
    }
    catch (err) {
        res.status(403).json({ error: "Invalid or expired refresh token" });
    }
}
async function getMe(req, res, next) {
    try {
        const userId = parseInt(req.user.userId, 10);
        const user = await prisma_js_1.default.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true,
                profile: {
                    select: {
                        id: true,
                        profileCompleted: true,
                        monthlyIncome: true,
                        monthlyExpenses: true,
                    },
                },
            },
        });
        if (!user) {
            res.status(404).json({ error: "User not found" });
            return;
        }
        res.json({ user });
    }
    catch (err) {
        next(err);
    }
}
