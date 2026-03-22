import { Router, type IRouter } from "express";
import { db } from "../db/index.js";
import { accuracyLog, predictions } from "@oracle/shared";
import { eq, and, count, sql } from "drizzle-orm";

const router: IRouter = Router();

// GET /accuracy — overall accuracy stats
router.get("/accuracy", async (_req, res) => {
  try {
    const [overall] = await db
      .select({
        total: count(),
        correct: sql<number>`SUM(CASE WHEN ${accuracyLog.wasCorrect} THEN 1 ELSE 0 END)`,
      })
      .from(accuracyLog);

    const total = overall?.total ?? 0;
    const correct = Number(overall?.correct ?? 0);
    const accuracyPct = total > 0 ? Math.round((correct / total) * 100) : 0;

    res.json({
      total,
      correct,
      accuracy_pct: accuracyPct,
      note: "Baseline comparison will be added in ORC-010",
    });
  } catch (err) {
    console.error("GET /accuracy error:", err);
    res.status(500).json({ error: "Failed to fetch accuracy stats", code: "INTERNAL_ERROR" });
  }
});

export default router;
