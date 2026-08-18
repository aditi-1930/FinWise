"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const index_js_1 = __importDefault(require("./routes/index.js"));
const errorHandler_js_1 = require("./middleware/errorHandler.js");
const schedulerService_js_1 = require("./services/schedulerService.js");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
app.use((0, cors_1.default)({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", process.env.FRONTEND_URL || "*"],
    credentials: true,
}));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// API Base URL: /api/v1
app.use("/api/v1", index_js_1.default);
// Fallback error handler
app.use(errorHandler_js_1.errorHandler);
app.listen(PORT, () => {
    console.log(`🚀 FinWise Server is running on port ${PORT}`);
    console.log(`📡 API Base URL: http://localhost:${PORT}/api/v1`);
    (0, schedulerService_js_1.initializeScheduler)();
});
exports.default = app;
