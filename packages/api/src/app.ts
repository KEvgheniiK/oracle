import express, { type Express } from "express";
import { requestLogger } from "./middleware/requestLogger.js";
import { apiKeyAuth } from "./middleware/auth.js";
import healthRouter from "./routes/health.js";
import eventsRouter from "./routes/events.js";
import fightsRouter from "./routes/fights.js";
import predictionsRouter from "./routes/predictions.js";
import accuracyRouter from "./routes/accuracy.js";

const app: Express = express();

app.use(express.json());
app.use(requestLogger);

// Health check — no auth required
app.use("/", healthRouter);

// All other routes require API key auth
app.use("/", apiKeyAuth, eventsRouter);
app.use("/", apiKeyAuth, fightsRouter);
app.use("/", apiKeyAuth, predictionsRouter);
app.use("/", apiKeyAuth, accuracyRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found", code: "NOT_FOUND" });
});

// Global error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Unhandled error:", err);
    res.status(500).json({ error: "Internal server error", code: "INTERNAL_ERROR" });
  }
);

const port = parseInt(process.env["PORT"] ?? "3000", 10);

app.listen(port, () => {
  console.log(`🚀 ORACLE API running on port ${port}`);
  console.log(`   Environment: ${process.env["NODE_ENV"] ?? "development"}`);
});

export default app;
