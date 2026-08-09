require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const path = require("path");

const connectToDB = require("./config/database");
const { notFound, errorsHandling } = require("./middlewares/errors");
const { scheduleAutoCheckOut } = require("./scheduledJobs/autoCheckOutJob");
const {
  schedulePricePrediction,
  executeCycle: ecpr,
} = require("./scheduledJobs/pricePredictionJob");
const axiosAPIs = require("./utils/axiosAPIs");
const {
  schedulePriceHistory,
  executeCycle: ecp,
} = require("./scheduledJobs/priceHistoryJob");

const app = express();

connectToDB()
  .then(() => {
    scheduleAutoCheckOut();
    schedulePriceHistory();
    schedulePricePrediction();
  })
  .catch((err) => {
    console.error("Jobs not scheduled:", err.message);
    process.exit(1);
  });

app.use(express.json());
app.use(require("./middlewares/logger"));
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(cookieParser());
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  }),
);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", require("./routers/auth"));
app.use("/api/admin", require("./routers/admin"));
app.use("/api/owners", require("./routers/owners"));
app.use("/api/guests", require("./routers/guests"));
app.use("/api/hotels", require("./routers/hotels"));
app.use("/api/roomTypes", require("./routers/roomTypes"));
app.use("/api/facilities", require("./routers/facilities"));
app.use("/api/reservations", require("./routers/reservations"));
app.use("/api/payments", require("./routers/payments"));
app.use("/api/reviews", require("./routers/reviews"));
app.use("/api/priceHistory", require("./routers/priceHistories"));
app.use("/api/sentimentAnalysis", require("./routers/sentimentAnalysis"));
app.use("/api/pricePredictions", require("./routers/pricePredictions"));
app.use("/api/favorites", require("./routers/favorites"));
app.use("/api/analytics", require("./routers/analytics"));

app.use(notFound);
app.use(errorsHandling);

const PORT = process.env.PORT;
app.listen(PORT, () =>
  console.log(
    `Server Server Server running in ${process.env.NODE_ENV} mode and in ${process.env.HOST_URL}:${PORT}`,
  ),
);
