/**
 * ORACLE — Database Schema
 * Shared Drizzle ORM table definitions used across all packages.
 */
import {
  pgTable,
  serial,
  text,
  varchar,
  integer,
  real,
  boolean,
  timestamp,
  index,
  uniqueIndex,
  primaryKey,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// ---------------------------------------------------------------------------
// fighters
// ---------------------------------------------------------------------------
export const fighters = pgTable(
  "fighters",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 200 }).notNull(),
    nickname: varchar("nickname", { length: 200 }),
    weightClass: varchar("weight_class", { length: 100 }),
    reach: real("reach"),
    heightCm: real("height_cm"),
    stance: varchar("stance", { length: 50 }),
    wins: integer("wins").notNull().default(0),
    losses: integer("losses").notNull().default(0),
    draws: integer("draws").notNull().default(0),
    strikeAccuracyPct: real("strike_accuracy_pct"),
    tdAccuracyPct: real("td_accuracy_pct"),
    sigStrikesPerMin: real("sig_strikes_per_min"),
    strikeAbsorptionRate: real("strike_absorption_rate"),
    styleTags: text("style_tags").array().default(sql`'{}'::text[]`),
    sourceUrl: text("source_url"),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    nameIdx: uniqueIndex("fighters_name_idx").on(table.name),
  })
);

// ---------------------------------------------------------------------------
// events
// ---------------------------------------------------------------------------
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 300 }).notNull(),
  sport: varchar("sport", { length: 50 }).notNull().default("MMA"),
  date: timestamp("date", { withTimezone: true }).notNull(),
  location: varchar("location", { length: 200 }),
  status: varchar("status", { length: 50 }).notNull().default("upcoming"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// fights
// ---------------------------------------------------------------------------
export const fights = pgTable(
  "fights",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id),
    fighterAId: integer("fighter_a_id")
      .notNull()
      .references(() => fighters.id),
    fighterBId: integer("fighter_b_id")
      .notNull()
      .references(() => fighters.id),
    winnerId: integer("winner_id").references(() => fighters.id),
    result: varchar("result", { length: 50 }),
    method: varchar("method", { length: 100 }),
    round: integer("round"),
    timeSeconds: integer("time_seconds"),
    isMainEvent: boolean("is_main_event").notNull().default(false),
    weightClass: varchar("weight_class", { length: 100 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    eventIdIdx: index("fights_event_id_idx").on(table.eventId),
  })
);

// ---------------------------------------------------------------------------
// odds_snapshots
// ---------------------------------------------------------------------------
export const oddsSnapshots = pgTable(
  "odds_snapshots",
  {
    id: serial("id").primaryKey(),
    fightId: integer("fight_id")
      .notNull()
      .references(() => fights.id),
    bookmaker: varchar("bookmaker", { length: 100 }).notNull(),
    fighterAOdds: real("fighter_a_odds").notNull(),
    fighterBOdds: real("fighter_b_odds").notNull(),
    intervalLabel: varchar("interval_label", { length: 20 }),
    hoursBeforeFight: real("hours_before_fight"),
    rawResponse: text("raw_response"),
    snapshotAt: timestamp("snapshot_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    fightSnapshotIdx: index("odds_fight_snapshot_idx").on(
      table.fightId,
      table.snapshotAt
    ),
    uniqueSnapshot: uniqueIndex("odds_unique_snapshot_idx").on(
      table.fightId,
      table.bookmaker,
      table.intervalLabel
    ),
  })
);

// ---------------------------------------------------------------------------
// predictions
// ---------------------------------------------------------------------------
export const predictions = pgTable(
  "predictions",
  {
    id: serial("id").primaryKey(),
    fightId: integer("fight_id")
      .notNull()
      .references(() => fights.id),
    modelUsed: varchar("model_used", { length: 100 }).notNull(),
    winnerPredicted: integer("winner_predicted").references(() => fighters.id),
    confidencePct: real("confidence_pct").notNull(),
    methodPredicted: varchar("method_predicted", { length: 50 }),
    reasoning: text("reasoning"),
    edgePct: real("edge_pct"),
    riskLevel: varchar("risk_level", { length: 20 }),
    rawOutput: text("raw_output"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    fightIdIdx: index("predictions_fight_id_idx").on(table.fightId),
  })
);

// ---------------------------------------------------------------------------
// accuracy_log
// ---------------------------------------------------------------------------
export const accuracyLog = pgTable("accuracy_log", {
  id: serial("id").primaryKey(),
  predictionId: integer("prediction_id")
    .notNull()
    .references(() => predictions.id),
  actualWinnerId: integer("actual_winner_id").references(() => fighters.id),
  wasCorrect: boolean("was_correct").notNull(),
  clvEdge: real("clv_edge"),
  evaluatedAt: timestamp("evaluated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// fighter_embeddings  (pgvector)
// ---------------------------------------------------------------------------
export const fighterEmbeddings = pgTable(
  "fighter_embeddings",
  {
    id: serial("id").primaryKey(),
    fighterId: integer("fighter_id")
      .notNull()
      .references(() => fighters.id),
    chunkType: varchar("chunk_type", { length: 50 }).notNull(),
    content: text("content").notNull(),
    // vector(1536) — added via raw SQL migration because drizzle doesn't support custom types inline
    // embedding: vector("embedding", { dimensions: 1536 })
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    fighterChunkUnique: uniqueIndex("fighter_chunk_unique_idx").on(
      table.fighterId,
      table.chunkType
    ),
  })
);

// ---------------------------------------------------------------------------
// news_items
// ---------------------------------------------------------------------------
export const newsItems = pgTable(
  "news_items",
  {
    id: serial("id").primaryKey(),
    url: text("url").notNull(),
    headline: text("headline").notNull(),
    bodySnippet: text("body_snippet"),
    fighterIds: integer("fighter_ids").array().default(sql`'{}'::integer[]`),
    relevanceScore: integer("relevance_score").notNull().default(0),
    source: varchar("source", { length: 100 }).notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => ({
    urlUnique: uniqueIndex("news_url_unique_idx").on(table.url),
  })
);

// ---------------------------------------------------------------------------
// Type exports
// ---------------------------------------------------------------------------
export type Fighter = typeof fighters.$inferSelect;
export type NewFighter = typeof fighters.$inferInsert;
export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;
export type Fight = typeof fights.$inferSelect;
export type NewFight = typeof fights.$inferInsert;
export type OddsSnapshot = typeof oddsSnapshots.$inferSelect;
export type NewOddsSnapshot = typeof oddsSnapshots.$inferInsert;
export type Prediction = typeof predictions.$inferSelect;
export type NewPrediction = typeof predictions.$inferInsert;
export type AccuracyLog = typeof accuracyLog.$inferSelect;
export type NewAccuracyLog = typeof accuracyLog.$inferInsert;
export type FighterEmbedding = typeof fighterEmbeddings.$inferSelect;
export type NewFighterEmbedding = typeof fighterEmbeddings.$inferInsert;
export type NewsItem = typeof newsItems.$inferSelect;
export type NewNewsItem = typeof newsItems.$inferInsert;
