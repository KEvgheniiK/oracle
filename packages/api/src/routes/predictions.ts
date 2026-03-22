import { Router, type IRouter } from "express";
import { db } from "../db/index.js";
import { predictions, fights } from "@oracle/shared";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// POST /predictions/:fightId — trigger prediction for a fight
router.post("/predictions/:fightId", async (req, res) => {
  try {
    const fightId = parseInt(req.params["fightId"] ?? "0", 10);
    if (isNaN(fightId)) {
      res.status(400).json({ error: "Invalid fight ID", code: "BAD_REQUEST" });
      return;
    }

    const [fight] = await db.select().from(fights).where(eq(fights.id, fightId));
    if (!fight) {
      res.status(404).json({ error: "Fight not found", code: "NOT_FOUND" });
      return;
    }

    // Prediction engine will be implemented in ORC-009 (@oracle/ml-core)
    // Placeholder response until ml-core is wired in
    res.status(202).json({
      message: "Prediction engine not yet connected — implement ORC-007 to ORC-009",
      fightId,
    });
  } catch (err) {
    console.error(`POST /predictions/${req.params["fightId"]} error:`, err);
    res.status(500).json({ error: "Failed to generate prediction", code: "INTERNAL_ERROR" });
  }
});

// GET /predictions/:fightId — get existing prediction
router.get("/predictions/:fightId", async (req, res) => {
  try {
    const fightId = parseInt(req.params["fightId"] ?? "0", 10);
    if (isNaN(fightId)) {
      res.status(400).json({ error: "Invalid fight ID", code: "BAD_REQUEST" });
      return;
    }

    const [prediction] = await db
      .select()
      .from(predictions)
      .where(eq(predictions.fightId, fightId))
      .orderBy(predictions.createdAt)
      .limit(1);

    if (!prediction) {
      res.status(404).json({ error: "No prediction found for this fight", code: "NOT_FOUND" });
      return;
    }

    res.json(prediction);
  } catch (err) {
    console.error(`GET /predictions/${req.params["fightId"]} error:`, err);
    res.status(500).json({ error: "Failed to fetch prediction", code: "INTERNAL_ERROR" });
  }
});

export default router;
