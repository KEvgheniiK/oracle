import { Router, type IRouter } from "express";
import { db } from "../db/index.js";
import { events, fights, fighters } from "@oracle/shared";
import { eq, gte } from "drizzle-orm";

const router: IRouter = Router();

// GET /events — list upcoming events with fight cards
router.get("/events", async (_req, res) => {
  try {
    const upcomingEvents = await db
      .select()
      .from(events)
      .where(gte(events.date, new Date()))
      .orderBy(events.date);

    const result = await Promise.all(
      upcomingEvents.map(async (event) => {
        const eventFights = await db
          .select({
            id: fights.id,
            isMainEvent: fights.isMainEvent,
            weightClass: fights.weightClass,
            fighterAName: fighters.name,
          })
          .from(fights)
          .innerJoin(fighters, eq(fights.fighterAId, fighters.id))
          .where(eq(fights.eventId, event.id));

        return { ...event, fights: eventFights };
      })
    );

    res.json(result);
  } catch (err) {
    console.error("GET /events error:", err);
    res.status(500).json({ error: "Failed to fetch events", code: "INTERNAL_ERROR" });
  }
});

export default router;
