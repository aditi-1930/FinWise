import { Router } from "express";
import { register, login, refresh, getMe } from "../controllers/authController.js";
import {
  getProfile,
  updateProfile,
  addAsset,
  updateAsset,
  deleteAsset,
  addLiability,
  updateLiability,
  deleteLiability,
  addInsurance,
  updateInsurance,
  deleteInsurance,
  submitRiskAssessment,
  getProfileHistory,
} from "../controllers/profileController.js";
import {
  getGoals,
  createGoal,
  getGoalById,
  updateGoal,
  deleteGoal,
  addGoalContribution,
  getGoalProgress,
} from "../controllers/goalController.js";
import { simulateGoalScenarios } from "../controllers/simulatorController.js";
import {
  getLoanProducts,
  getInsuranceProducts,
  getProductById,
} from "../controllers/productController.js";
import {
  getTrackedSymbols,
  getMarketHistory,
  getMarketAnalytics,
} from "../controllers/marketController.js";
import {
  getRecommendations,
  updateRecommendationStatus,
} from "../controllers/recommendationController.js";
import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "../controllers/notificationController.js";
import { chatWithAssistant } from "../controllers/assistantController.js";
import { authenticateToken } from "../middleware/auth.js";

const router = Router();

// Health check
router.get("/health", (_req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString(), service: "FinWise API" });
});

// 5.1 Auth
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/refresh", refresh);
router.get("/auth/me", authenticateToken, getMe);

// 5.2 Profile Engine
router.get("/profile", authenticateToken, getProfile);
router.put("/profile", authenticateToken, updateProfile);
router.post("/profile/assets", authenticateToken, addAsset);
router.put("/profile/assets/:id", authenticateToken, updateAsset);
router.delete("/profile/assets/:id", authenticateToken, deleteAsset);
router.post("/profile/liabilities", authenticateToken, addLiability);
router.put("/profile/liabilities/:id", authenticateToken, updateLiability);
router.delete("/profile/liabilities/:id", authenticateToken, deleteLiability);
router.post("/profile/insurance", authenticateToken, addInsurance);
router.put("/profile/insurance/:id", authenticateToken, updateInsurance);
router.delete("/profile/insurance/:id", authenticateToken, deleteInsurance);
router.put("/profile/risk-assessment", authenticateToken, submitRiskAssessment);
router.get("/profile/history", authenticateToken, getProfileHistory);

// 5.3 Goal Engine
router.get("/goals", authenticateToken, getGoals);
router.post("/goals", authenticateToken, createGoal);
router.get("/goals/:id", authenticateToken, getGoalById);
router.put("/goals/:id", authenticateToken, updateGoal);
router.delete("/goals/:id", authenticateToken, deleteGoal);
router.post("/goals/:id/contributions", authenticateToken, addGoalContribution);
router.get("/goals/:id/progress", authenticateToken, getGoalProgress);

// 5.4 Decision Simulator
router.post("/goals/:id/scenarios/simulate", authenticateToken, simulateGoalScenarios);

// 5.5 Product Catalog (Public & Verified)
router.get("/products/loans", getLoanProducts);
router.get("/products/insurance", getInsuranceProducts);
router.get("/products/:id", getProductById);

// 5.6 Market Data & Analytics
router.get("/market/symbols", getTrackedSymbols);
router.get("/market/:symbol/history", getMarketHistory);
router.get("/market/:symbol/analytics", getMarketAnalytics);

// 5.7 Recommendations & Notifications
router.get("/recommendations", authenticateToken, getRecommendations);
router.put("/recommendations/:id/status", authenticateToken, updateRecommendationStatus);
router.get("/notifications", authenticateToken, getNotifications);
router.put("/notifications/read-all", authenticateToken, markAllNotificationsAsRead);
router.put("/notifications/:id/read", authenticateToken, markNotificationAsRead);

// 5.8 AI Assistant
router.post("/assistant/chat", authenticateToken, chatWithAssistant);

export default router;