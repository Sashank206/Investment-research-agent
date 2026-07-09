import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { errorHandler } from "./middleware/errorHandler.js";
import companyRoutes from "./routes/company.js";
import historyRoutes from "./routes/history.js";
import reportRoutes from "./routes/report.js";

dotenv.config();

const app = express();

// ─── CORS ──────────────────────────────────────────────────────────────────
const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://localhost:5175",
  "http://localhost:3000",
  "https://investment-research-agent-gamma.vercel.app",
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (e.g. curl, Postman) or from allowed origins
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy: Origin ${origin} is not allowed.`));
    }
  },
  credentials: true,
}));

app.use(express.json({ limit: "10mb" }));

// ─── REQUEST LOGGING ───────────────────────────────────────────────────────
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ─── ROUTES ────────────────────────────────────────────────────────────────
app.use("/api/company", companyRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/report", reportRoutes);

// ─── HEALTH CHECK ──────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
  res.json({
    message: "Investment Research Agent API Running 🚀",
    status: "healthy",
    timestamp: new Date().toISOString(),
  });
});

// ─── GLOBAL ERROR HANDLER ──────────────────────────────────────────────────
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n Server running on http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || "development"}`);
});
