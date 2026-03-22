/**
 * ORACLE — Seed script
 * Inserts test fighters, a test event, and test fights for development.
 * Run: pnpm --filter @oracle/api db:seed
 */
import { db } from "./index.js";
import { fighters, events, fights } from "@oracle/shared";

async function seed(): Promise<void> {
  console.log("🌱 Seeding ORACLE database...");

  // Upsert 3 test fighters
  const [jonJones] = await db
    .insert(fighters)
    .values({
      name: "Jon Jones",
      nickname: "Bones",
      weightClass: "Heavyweight",
      reach: 84.5,
      heightCm: 193,
      stance: "Orthodox",
      wins: 28,
      losses: 1,
      draws: 0,
      strikeAccuracyPct: 57,
      tdAccuracyPct: 44,
      sigStrikesPerMin: 4.3,
      styleTags: ["grappling", "wrestling", "clinch", "unorthodox-striking"],
    })
    .onConflictDoUpdate({
      target: fighters.name,
      set: { updatedAt: new Date() },
    })
    .returning();

  const [stipeM] = await db
    .insert(fighters)
    .values({
      name: "Stipe Miocic",
      nickname: "Stone Cold",
      weightClass: "Heavyweight",
      reach: 79,
      heightCm: 193,
      stance: "Orthodox",
      wins: 20,
      losses: 4,
      draws: 0,
      strikeAccuracyPct: 51,
      tdAccuracyPct: 33,
      sigStrikesPerMin: 3.7,
      styleTags: ["boxing", "wrestling", "cardio"],
    })
    .onConflictDoUpdate({
      target: fighters.name,
      set: { updatedAt: new Date() },
    })
    .returning();

  const [islamM] = await db
    .insert(fighters)
    .values({
      name: "Islam Makhachev",
      nickname: "Eagle",
      weightClass: "Lightweight",
      reach: 70,
      heightCm: 178,
      stance: "Orthodox",
      wins: 26,
      losses: 1,
      draws: 0,
      strikeAccuracyPct: 55,
      tdAccuracyPct: 82,
      sigStrikesPerMin: 4.1,
      styleTags: ["grappling", "wrestling", "sambo", "ground-and-pound"],
    })
    .onConflictDoUpdate({
      target: fighters.name,
      set: { updatedAt: new Date() },
    })
    .returning();

  console.log(`  ✓ Fighters: ${jonJones!.name}, ${stipeM!.name}, ${islamM!.name}`);

  // Insert 1 test event
  const [testEvent] = await db
    .insert(events)
    .values({
      name: "UFC 310: Jones vs Miocic",
      sport: "MMA",
      date: new Date("2025-03-15T23:00:00Z"),
      location: "Las Vegas, NV",
      status: "upcoming",
    })
    .onConflictDoNothing()
    .returning();

  if (testEvent) {
    console.log(`  ✓ Event: ${testEvent.name}`);

    // Insert 1 test fight
    await db
      .insert(fights)
      .values({
        eventId: testEvent.id,
        fighterAId: jonJones!.id,
        fighterBId: stipeM!.id,
        isMainEvent: true,
        weightClass: "Heavyweight",
      })
      .onConflictDoNothing();

    console.log(`  ✓ Fight: Jones vs Miocic`);
  }

  console.log("✅ Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
