import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import prisma from "../config/prisma.js";
import { AuthenticatedRequest, JwtPayload } from "../types/index.js";

const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "finwise_access_jwt_secret_key_2026_super_secure";
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "finwise_refresh_jwt_secret_key_2026_super_secure";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

function generateTokens(payload: JwtPayload) {
  const accessToken = jwt.sign(payload, JWT_ACCESS_SECRET, { expiresIn: "15m" });
  const refreshToken = jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: "7d" });
  return { accessToken, refreshToken };
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, email, password, phone } = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      res.status(409).json({ error: "An account with this email already exists" });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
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

    const tokenPayload: JwtPayload = {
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
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { profile: true },
    });

    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const tokenPayload: JwtPayload = {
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
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ error: "Refresh token required" });
      return;
    }

    const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as JwtPayload;
    const tokenPayload: JwtPayload = {
      userId: decoded.userId,
      email: decoded.email,
      name: decoded.name,
    };

    const accessToken = jwt.sign(tokenPayload, JWT_ACCESS_SECRET, { expiresIn: "15m" });
    res.json({ accessToken });
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired refresh token" });
  }
}

export async function getMe(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const userId = parseInt(req.user!.userId, 10);
    const user = await prisma.user.findUnique({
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
  } catch (err) {
    next(err);
  }
}