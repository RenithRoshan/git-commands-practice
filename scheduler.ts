import cron from "node-cron";
import { runUserActionsIncremental } from "./src/lib/analytics/runUserActionsIncremental";

console.log("🚀 Scheduler started");

let isRunning = false;

async function runAnalytics() {
  if (isRunning) {
    console.log("⚠️ Still running, skipping...");
    return;
  }

  isRunning = true;
  console.log("🕒 Running analytics...");

  try {
    await runUserActionsIncremental();
  } catch (err) {
    console.error("❌ Analytics failed:", err);
  } finally {
    isRunning = false;
  }
}

// Run immediately on startup
runAnalytics();

// Then every 5 minutes
// cron.schedule("*/5 * * * *", runAnalytics);

cron.schedule("0 1 * * *", runAnalytics); // Run every day at 1:00 AM (UTC)

// Keep process alive
process.on("SIGTERM", () => process.exit(0));
process.on("SIGINT", () => process.exit(0));
