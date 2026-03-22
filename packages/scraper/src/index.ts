/**
 * ORACLE Scraper — cron scheduler
 * Runs data collection jobs on schedule.
 */
import cron from "node-cron";

console.log("🕐 ORACLE Scraper starting...");

// Odds snapshots: every 6 hours
cron.schedule("0 */6 * * *", async () => {
  console.log(`[${new Date().toISOString()}] Running odds snapshot job...`);
  // ORC-004: odds scraper will be wired here
});

// News scraper: every 6 hours (offset by 3h from odds)
cron.schedule("0 3,9,15,21 * * *", async () => {
  console.log(`[${new Date().toISOString()}] Running news scraper job...`);
  // ORC-005: news scraper will be wired here
});

console.log("✅ Scraper cron jobs scheduled");
