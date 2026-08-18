"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authController_js_1 = require("../controllers/authController.js");
const profileController_js_1 = require("../controllers/profileController.js");
const goalController_js_1 = require("../controllers/goalController.js");
const simulatorController_js_1 = require("../controllers/simulatorController.js");
const productController_js_1 = require("../controllers/productController.js");
const marketController_js_1 = require("../controllers/marketController.js");
const recommendationController_js_1 = require("../controllers/recommendationController.js");
const notificationController_js_1 = require("../controllers/notificationController.js");
const assistantController_js_1 = require("../controllers/assistantController.js");
const auth_js_1 = require("../middleware/auth.js");
const router = (0, express_1.Router)();
// Health check
router.get("/health", (_req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString(), service: "FinWise API" });
});
// 5.1 Auth
router.post("/auth/register", authController_js_1.register);
router.post("/auth/login", authController_js_1.login);
router.post("/auth/refresh", authController_js_1.refresh);
router.get("/auth/me", auth_js_1.authenticateToken, authController_js_1.getMe);
// 5.2 Profile Engine
router.get("/profile", auth_js_1.authenticateToken, profileController_js_1.getProfile);
router.put("/profile", auth_js_1.authenticateToken, profileController_js_1.updateProfile);
router.post("/profile/assets", auth_js_1.authenticateToken, profileController_js_1.addAsset);
router.put("/profile/assets/:id", auth_js_1.authenticateToken, profileController_js_1.updateAsset);
router.delete("/profile/assets/:id", auth_js_1.authenticateToken, profileController_js_1.deleteAsset);
router.post("/profile/liabilities", auth_js_1.authenticateToken, profileController_js_1.addLiability);
router.put("/profile/liabilities/:id", auth_js_1.authenticateToken, profileController_js_1.updateLiability);
router.delete("/profile/liabilities/:id", auth_js_1.authenticateToken, profileController_js_1.deleteLiability);
router.post("/profile/insurance", auth_js_1.authenticateToken, profileController_js_1.addInsurance);
router.put("/profile/insurance/:id", auth_js_1.authenticateToken, profileController_js_1.updateInsurance);
router.delete("/profile/insurance/:id", auth_js_1.authenticateToken, profileController_js_1.deleteInsurance);
router.put("/profile/risk-assessment", auth_js_1.authenticateToken, profileController_js_1.submitRiskAssessment);
router.get("/profile/history", auth_js_1.authenticateToken, profileController_js_1.getProfileHistory);
// 5.3 Goal Engine
router.get("/goals", auth_js_1.authenticateToken, goalController_js_1.getGoals);
router.post("/goals", auth_js_1.authenticateToken, goalController_js_1.createGoal);
router.get("/goals/:id", auth_js_1.authenticateToken, goalController_js_1.getGoalById);
router.put("/goals/:id", auth_js_1.authenticateToken, goalController_js_1.updateGoal);
router.delete("/goals/:id", auth_js_1.authenticateToken, goalController_js_1.deleteGoal);
router.post("/goals/:id/contributions", auth_js_1.authenticateToken, goalController_js_1.addGoalContribution);
router.get("/goals/:id/progress", auth_js_1.authenticateToken, goalController_js_1.getGoalProgress);
// 5.4 Decision Simulator
router.post("/goals/:id/scenarios/simulate", auth_js_1.authenticateToken, simulatorController_js_1.simulateGoalScenarios);
// 5.5 Product Catalog (Public & Verified)
router.get("/products/loans", productController_js_1.getLoanProducts);
router.get("/products/insurance", productController_js_1.getInsuranceProducts);
router.get("/products/:id", productController_js_1.getProductById);
// 5.6 Market Data & Analytics
router.get("/market/symbols", marketController_js_1.getTrackedSymbols);
router.get("/market/:symbol/history", marketController_js_1.getMarketHistory);
router.get("/market/:symbol/analytics", marketController_js_1.getMarketAnalytics);
// 5.7 Recommendations & Notifications
router.get("/recommendations", auth_js_1.authenticateToken, recommendationController_js_1.getRecommendations);
router.put("/recommendations/:id/status", auth_js_1.authenticateToken, recommendationController_js_1.updateRecommendationStatus);
router.get("/notifications", auth_js_1.authenticateToken, notificationController_js_1.getNotifications);
router.put("/notifications/read-all", auth_js_1.authenticateToken, notificationController_js_1.markAllNotificationsAsRead);
router.put("/notifications/:id/read", auth_js_1.authenticateToken, notificationController_js_1.markNotificationAsRead);
// 5.8 AI Assistant
router.post("/assistant/chat", auth_js_1.authenticateToken, assistantController_js_1.chatWithAssistant);
exports.default = router;
