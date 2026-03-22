import { Router, type IRouter } from "express";
import { db } from "../db/index.js";
import { fights, fighters, events, predictions, oddsSnapshots } from "@oracle/shared";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// GET /fights/:id — fight details with fighters, odds, any existing prediction
router.get("/fights/:id", async (req, res) => {
  try {
    const fightId = parseInt(req.params["id"] ?? "0", 10);
    if (isNaN(fightId)) {
      res.status(400).json({ error: "Invalid fight ID", code: "BAD_REQUEST" });
      return;
    }

    const [fight] = await db.select().from(fights).where(eq(fights.id, fightId));
    if (!fight) {
      res.status(404).json({ error: "Fight not found", code: "NOT_FOUND" });
      return;
    }

    const [fighterA, fighterB, event] = await Promise.all([
      db.select().from(fighters).where(eq(fighters.id, fight.fighterAId)).then(([f]) => f),
      db.select().from(fighters).where(eq(fighters.id, fight.fighterBId)).then(([f]) => f),
      db.select().from(events).where(eq(events.id, fight.eventId)).then(([e]) => e),
    ]);

    const [latestPrediction] = await db
      .select()
      .from(predictions)
      .where(eq(predictions.fightId, fightId))
      .orderBy(predictions.createdAt)
      .limit(1);

    const odds = await db
      .select()
      .from(oddsSnapshots)
      .where(eq(oddsSnapshots.fightId, fightId))
      .orderBy(oddsSnapshots.snapshotAt);

    res.json({ fight, fighterA, fighterB, event, prediction: latestPrediction ?? null, odds });
  } catch (err) {
    console.error(`GET /fights/${req.params["id"]} error:`, err);
    res.status(500).json({ error: "Failed to fetch fight", code: "INTERNAL_ERROR" });
  }
});

// GET /fights/:id/odds-history — odds movement chart data
router.get("/fights/:id/odds-history", async (req, res) => {
  try {
    const fightId = parseInt(req.params["id"] ?? "0", 10);
    if (isNaN(fightId)) {
      res.status(400).json({ error: "Invalid fight ID", code: "BAD_REQUEST" });
      return;
    }

    const oddsHistory = await db
      .select()
      .from(oddsSnapshots)
      .where(eq(oddsSnapshots.fightId, fightId))
      .orderBy(oddsSnapshots.snapshotAt);

    res.json(oddsHistory);
  } catch (err) {
    console.error(`GET /fights/${req.params["id"]}/odds-history error:`, err);
    res.status(500).json({ error: "Failed to fetch odds history", code: "INTERNAL_ERROR" });
  }
});

export default router;
