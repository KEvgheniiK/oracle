/**
 * ORC-003: UFC Stats scraper — fighter profiles
 * Scrapes ufcstats.com A-Z fighter index.
 * Run: pnpm --filter @oracle/scraper scrape:fighters
 */
import * as cheerio from "cheerio";
import pLimit from "p-limit";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { fighters } from "@oracle/shared";
import { fetchWithRetry, RateLimiter } from "../utils/http.js";

const BASE_URL = "http://www.ufcstats.com";
const ROBOTS_CHECK_URL = `${BASE_URL}/robots.txt`;
const FIGHTERS_URL = `${BASE_URL}/statistics/fighters`;

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env["DATABASE_URL"] });
const db = drizzle(pool, { schema: { fighters } });

const rateLimiter = new RateLimiter(1000); // 1 req/sec
const concurrencyLimit = pLimit(2); // max 2 concurrent

async function checkRobots(): Promise<boolean> {
  try {
    const txt = await fetchWithRetry(ROBOTS_CHECK_URL);
    const isBlocked = txt.includes("Disallow: /statistics/fighters");
    if (isBlocked) {
      console.warn("robots.txt disallows /statistics/fighters — aborting");
    }
    return !isBlocked;
  } catch {
    console.warn("Could not fetch robots.txt — proceeding cautiously");
    return true;
  }
}

function parseRecord(record: string): { wins: number; losses: number; draws: number } {
  const match = record.match(/(\d+)-(\d+)-(\d+)/);
  if (!match) return { wins: 0, losses: 0, draws: 0 };
  return {
    wins: parseInt(match[1] ?? "0", 10),
    losses: parseInt(match[2] ?? "0", 10),
    draws: parseInt(match[3] ?? "0", 10),
  };
}

function parseReach(reach: string): number | null {
  const match = reach.match(/(\d+\.?\d*)/);
  return match ? parseFloat(match[1] ?? "0") : null;
}

type FighterInsert = typeof fighters.$inferInsert;
async function scrapeFighterProfile(url: string): Promise<Partial<FighterInsert> | null> {
  await rateLimiter.throttle();
  try {
    const html = await fetchWithRetry(url);
    const $ = cheerio.load(html);

    const name = $("span.b-content__title-highlight").text().trim();
    if (!name) return null;

    const nickname = $("p.b-content__Nickname").text().trim() || undefined;

    const stats: Record<string, string> = {};
    $("li.b-list__box-list-item").each((_i, el) => {
      const label = $(el).find("i.b-list__box-item-title").text().trim().toLowerCase();
      const value = $(el).text().replace($(el).find("i").text(), "").trim();
      if (label) stats[label] = value;
    });

    const reach = stats["reach:"] ? parseReach(stats["reach:"] ?? "") : null;
    const stance = stats["stance:"] ?? undefined;

    const recordText = $("span.b-content__title-record").text().replace("Record:", "").trim();
    const record = parseRecord(recordText);

    const strikeAccText = stats["str. acc.:"] ?? "";
    const tdAccText = stats["td acc.:"] ?? "";
    const slpmText = stats["slpm:"] ?? "";

    return {
      name,
      nickname: nickname ?? null,
      reach: reach ?? null,
      stance: stance ?? null,
      ...record,
      strikeAccuracyPct: strikeAccText ? parseFloat(strikeAccText) : null,
      tdAccuracyPct: tdAccText ? parseFloat(tdAccText) : null,
      sigStrikesPerMin: slpmText ? parseFloat(slpmText) : null,
      sourceUrl: url,
    };
  } catch (err) {
    console.error(`Failed to scrape ${url}:`, err);
    return null;
  }
}

async function getFighterLinks(): Promise<string[]> {
  const links: string[] = [];
  const alphabet = "abcdefghijklmnopqrstuvwxyz".split("");

  for (const letter of alphabet) {
    await rateLimiter.throttle();
    try {
      const html = await fetchWithRetry(
        `${FIGHTERS_URL}?char=${letter}&page=all`
      );
      const $ = cheerio.load(html);
      $("a.b-link.b-link_style_black").each((_i, el) => {
        const href = $(el).attr("href");
        if (href && href.includes("/fighter-details/")) {
          links.push(href);
        }
      });
      console.log(`  ${letter.toUpperCase()}: found ${links.length} fighters so far`);
    } catch (err) {
      console.error(`Failed to fetch index for letter ${letter}:`, err);
    }
  }

  return [...new Set(links)];
}

export async function scrapeFighters(): Promise<void> {
  console.log("🥊 Starting UFC fighter scraper...");

  const allowed = await checkRobots();
  if (!allowed) process.exit(1);

  const links = await getFighterLinks();
  console.log(`Found ${links.length} unique fighter profile URLs`);

  let upserted = 0;
  let failed = 0;

  const tasks = links.map((url) =>
    concurrencyLimit(async () => {
      const data = await scrapeFighterProfile(url);
      if (!data || !data.name) {
        failed++;
        return;
      }

      try {
        await db
          .insert(fighters)
          .values({ name: data.name, wins: 0, losses: 0, draws: 0, ...data })
          .onConflictDoUpdate({
            target: fighters.name,
            set: { ...data, updatedAt: new Date() },
          });
        upserted++;
        if (upserted % 50 === 0) {
          console.log(`  Progress: ${upserted} fighters upserted`);
        }
      } catch (err) {
        console.error(`DB upsert failed for ${data.name}:`, err);
        failed++;
      }
    })
  );

  await Promise.all(tasks);
  await pool.end();

  console.log(`✅ Fighter scraper complete: ${upserted} upserted, ${failed} failed`);
}

// Run directly
scrapeFighters().catch((err) => {
  console.error("Scraper error:", err);
  process.exit(1);
});
