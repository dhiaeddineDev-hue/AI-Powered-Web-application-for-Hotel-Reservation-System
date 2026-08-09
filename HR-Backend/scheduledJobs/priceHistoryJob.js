const { spawn } = require("child_process");
const cron = require("node-cron");

const SCHEDULE = process.env.PRICE_HISTORY_CRON;
const executeCycle = async () => {
  const date = new Date();
  const year = date.getFullYear();
  try {
    const child = spawn(
      "node",
      ["./seeds/timeSeeder.js", "-impPriceHistory", year],
      {
        stdio: "inherit",
      },
    );

    child.on("close", (code) => {
      console.log(`\nProcess exited with code ${code}`);
    });
    console.log(`\nGet Price Histiry for ${year}`);
    const startedAt = Date.now();
    console.log(
      `\n[price-history] Cycle done in ${(Date.now() - startedAt) / 1000}s`,
    );
  } catch (err) {
    console.error("\n[price-history] Cycle failed:", err.message);
  }
};
const schedulePriceHistory = () => {
  if (!cron.validate(SCHEDULE)) {
    console.error(`\n[price-history] Invalid cron expression: ${SCHEDULE}`);
    return null;
  }

  const task = cron.schedule(SCHEDULE, executeCycle, {
    scheduled: true,
  });

  console.log(`[price-history] Scheduled with "${SCHEDULE}"`);

  return task;
};
module.exports = { schedulePriceHistory, executeCycle };
