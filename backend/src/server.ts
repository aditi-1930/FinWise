import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import apiRoutes from "./routes/index.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { initializeScheduler } from "./services/schedulerService.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173", process.env.FRONTEND_URL || "*"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Base URL: /api/v1
app.use("/api/v1", apiRoutes);

// Fallback error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 FinWise Server is running on port ${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api/v1`);
  initializeScheduler();
});

export default app;