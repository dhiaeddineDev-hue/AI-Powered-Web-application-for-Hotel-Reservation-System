const cron = require("node-cron");

const {
  runDailyPricePrediction,
} = require("../controllers/pricePredictionController");
require("dotenv").config();
const SCHEDULE = process.env.PRICE_PREDICTION_CRON;
const TIMEZONE = process.env.PRICE_PREDICTION_TZ;

let isRunning = false;

const executeCycle = async () => {
  console.log("\nStart Predictions....");
  if (isRunning) {
    console.warn(
      "\n[price-prediction] Previous cycle still running, skipping this tick.",
    );
    return;
  }

  isRunning = true;
  const startedAt = Date.now();

  try {
    const summary = await runDailyPricePrediction();
    console.log(
      `\n[price-prediction] Cycle done in ${(Date.now() - startedAt) / 1000}s:`,
      summary,
    );
  } catch (err) {
    console.error("\n[price-prediction] Cycle failed:", err.message);
  } finally {
    isRunning = false;
  }
};

const schedulePricePrediction = () => {
  if (!cron.validate(SCHEDULE)) {
    console.error(`\n[price-prediction] Invalid cron expression: ${SCHEDULE}`);
    return null;
  }

  const task = cron.schedule(SCHEDULE, executeCycle, {
    scheduled: true,
    timezone: TIMEZONE,
  });

  console.log(
    `\n[price-prediction] Scheduled with "${SCHEDULE}" (${TIMEZONE}).`,
  );

  return task;
};

module.exports = { schedulePricePrediction, executeCycle };
