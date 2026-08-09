const cron = require("node-cron");
const { Reservation } = require("../models/Reservation");
require("dotenv").config();
const SCHEDULE = "0 * * * *";
const autoCheckOutReservations = async () => {
  const now = new Date();
  try {
    const result = await Reservation.updateMany(
      { status: "checked_in", checkOutDate: { $lte: now } },
      { $set: { status: "checked_out" } },
      { runValidators: true },
    );
    return result.modifiedCount;
  } catch (err) {
    console.error("\n[auto-checkOut-reservations] Cycle failed:", err.message);
  }
};

const scheduleAutoCheckOut = () => {
  if (!cron.validate(SCHEDULE)) {
    console.error(
      `[auto-checkOut-reservations] Invalid cron expression: ${SCHEDULE}`,
    );
    return null;
  }
  cron.schedule(SCHEDULE, async () => {
    try {
      const count = await autoCheckOutReservations();
      console.log(`Auto check-out completed: ${count} reservation(s) updated`);
    } catch (error) {
      console.error("Auto check-out job failed:", error.message);
    }
  });
};

module.exports = { autoCheckOutReservations, scheduleAutoCheckOut };