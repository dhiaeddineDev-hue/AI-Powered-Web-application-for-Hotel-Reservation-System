// pricePredictionController.js
const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");

const axiosAPIs = require("../utils/axiosAPIs");
const { RoomType } = require("../models/RoomType");
const { Reservation } = require("../models/Reservation");
const { TimeFactor } = require("../models/TimeFactor");
const { PriceHistory } = require("../models/PriceHistory");
const PricePrediction = require("../models/PricePrediction");
const { Hotel } = require("../models/Hotel");
const { Owner } = require("../models/Owner");

const HORIZON_DAYS = 365;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfUTCDay = (d) => {
  const x = new Date(d);
  x.setUTCHours(0, 0, 0, 0);
  return x;
};

const addDays = (date, days) => new Date(date.getTime() + days * MS_PER_DAY);

const toISODay = (d) => new Date(d).toISOString().slice(0, 10);

const cyc = (value, period) => ({
  sin: Math.sin((2 * Math.PI * value) / period),
  cos: Math.cos((2 * Math.PI * value) / period),
});

const isoWeekOfYear = (date) => {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const dayNum = d.getUTCDay() === 0 ? 7 : d.getUTCDay();
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / MS_PER_DAY + 1) / 7);
};

const buildPriceHistoryIndex = (rows) => {
  const map = new Map();
  for (const r of rows) {
    map.set(`${r.roomType.toString()}|${toISODay(r.date)}`, r.price);
  }
  return map;
};

const buildTimeFactorIndex = (rows) => {
  const map = new Map();
  for (const r of rows) {
    map.set(`${r.hotel.toString()}|${toISODay(r.date)}`, r);
  }
  return map;
};

const previousWindowSum = (index, keyFn, fromDate, windowDays) => {
  let sum = 0;
  for (let i = 1; i <= windowDays; i++) {
    const day = toISODay(addDays(fromDate, -i));
    const value = index.get(keyFn(day));
    if (value !== undefined && value !== null) sum += value;
  }
  return sum;
};

const previousWindowAverage = (index, keyFn, fromDate, windowDays) => {
  let sum = 0;
  let count = 0;
  for (let i = 1; i <= windowDays; i++) {
    const day = toISODay(addDays(fromDate, -i));
    const value = index.get(keyFn(day));
    if (value !== undefined && value !== null) {
      sum += value;
      count += 1;
    }
  }
  return count > 0 ? Number(sum / count) : 0;
};
const buildDailyOccupancyIndex = async (roomTypes, fromDate, toDate) => {
  const bookedByDay = new Map();
  const rtIds = roomTypes.map((rt) => rt._id);

  const overlapping = await Reservation.find({
    roomType: { $in: rtIds },
    status: { $in: ["confirmed", "checked_in"] },
    checkInDate: { $lt: toDate },
    checkOutDate: { $gt: fromDate },
  })
    .select("roomType checkInDate checkOutDate numberOfRooms")
    .lean();

  for (const r of overlapping) {
    const rtId = r.roomType.toString();
    const start = new Date(Math.max(startOfUTCDay(r.checkInDate), fromDate));
    const end = new Date(Math.min(startOfUTCDay(r.checkOutDate), toDate));
    for (let d = new Date(start); d < end; d = addDays(d, 1)) {
      const key = `${rtId}|${toISODay(d)}`;
      bookedByDay.set(key, (bookedByDay.get(key) || 0) + r.numberOfRooms);
    }
  }

  return bookedByDay;
};

const buildDailyStatusCountIndex = async (
  roomTypes,
  fromDate,
  toDate,
  statuses,
) => {
  const map = new Map();
  const rtIds = roomTypes.map((rt) => rt._id);

  const rows = await Reservation.aggregate([
    {
      $match: {
        roomType: { $in: rtIds },
        status: { $in: statuses },
        checkInDate: { $gte: fromDate, $lt: toDate },
      },
    },
    {
      $group: {
        _id: {
          roomType: "$roomType",
          day: { $dateToString: { format: "%Y-%m-%d", date: "$checkInDate" } },
        },
        count: { $sum: 1 },
      },
    },
  ]);

  for (const r of rows) {
    map.set(`${r._id.roomType.toString()}|${r._id.day}`, r.count);
  }

  return map;
};

const buildBookingCountIndex = async (roomTypes, fromDate, toDate) => {
  const map = new Map();
  const rtIds = roomTypes.map((rt) => rt._id);

  const rows = await Reservation.aggregate([
    {
      $match: {
        roomType: { $in: rtIds },
        status: {
          $in: [
            "confirmed",
            "checked_in",
            "checked_out",
            "cancelled",
            "no_show",
          ],
        },
        checkInDate: { $gte: fromDate, $lt: toDate },
      },
    },
    {
      $group: {
        _id: {
          roomType: "$roomType",
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$checkInDate" },
          },
        },
        count: { $sum: 1 },
      },
    },
  ]);

  for (const r of rows) {
    map.set(`${r._id.roomType.toString()}|${r._id.day}`, r.count);
  }

  return map;
};

const buildOccupancyHistoryIndex = async (roomTypes, fromDate, toDate) => {
  const map = new Map();
  const rtIds = roomTypes.map((rt) => rt._id);

  const rows = await Reservation.aggregate([
    {
      $match: {
        roomType: { $in: rtIds },
        status: { $in: ["confirmed", "checked_in", "checked_out"] },
        checkInDate: { $gte: fromDate, $lt: toDate },
      },
    },
    {
      $group: {
        _id: {
          roomType: "$roomType",
          day: {
            $dateToString: { format: "%Y-%m-%d", date: "$checkInDate" },
          },
        },
        booked: { $sum: "$numberOfRooms" },
      },
    },
  ]);

  const inventoryById = new Map(
    roomTypes.map((rt) => [rt._id.toString(), rt.totalInventory]),
  );

  for (const r of rows) {
    const rtId = r._id.roomType.toString();
    const inv = inventoryById.get(rtId) || 0;
    const occ = inv > 0 ? Number(r.booked / inv) : 0;
    map.set(`${rtId}|${r._id.day}`, occ);
  }

  return map;
};

const extractFeatures = async (options = {}) => {
  const today = startOfUTCDay(options.today || new Date());
  const horizon = options.horizonDays || HORIZON_DAYS;

  const roomTypes = await RoomType.find()
    .select("_id name category basePrice totalInventory hotel")
    .lean();

  const windowStart = addDays(today, -7);
  const windowEnd = addDays(today, horizon);

  const priceRows = await PriceHistory.find({
    date: { $gte: windowStart, $lt: windowEnd },
  })
    .select("roomType date price")
    .lean();
  const priceIndex = buildPriceHistoryIndex(priceRows);

  const hotelIds = [...new Set(roomTypes.map((rt) => rt.hotel.toString()))];
  const timeFactorRows = await TimeFactor.find({
    hotel: { $in: hotelIds },
    date: { $gte: today, $lt: windowEnd },
  })
    .select("hotel date season holidayFlag eventFlag")
    .lean();
  const timeFactorIndex = buildTimeFactorIndex(timeFactorRows);

  const occupancyHistory = await buildOccupancyHistoryIndex(
    roomTypes,
    windowStart,
    today,
  );

  const bookingCountIndex = await buildBookingCountIndex(
    roomTypes,
    windowStart,
    windowEnd,
  );

  const dailyOccupancyIndex = await buildDailyOccupancyIndex(
    roomTypes,
    today,
    windowEnd,
  );

  const cancellationCountIndex = await buildDailyStatusCountIndex(
    roomTypes,
    today,
    windowEnd,
    ["cancelled", "no_show"],
  );

  const bookingDayCountIndex = await buildDailyStatusCountIndex(
    roomTypes,
    today,
    windowEnd,
    ["confirmed", "checked_in", "checked_out", "cancelled", "no_show"],
  );

  const inventoryById = new Map(
    roomTypes.map((rt) => [rt._id.toString(), rt.totalInventory]),
  );

  const featureRows = [];

  for (const rt of roomTypes) {
    const rtId = rt._id.toString();
    const hotelId = rt.hotel.toString();

    for (let offset = 0; offset < horizon; offset++) {
      const checkInDate = addDays(today, offset);
      const checkOutDate = addDays(checkInDate, 1);
      const isoDay = toISODay(checkInDate);

      const month = checkInDate.getUTCMonth() + 1;
      const dayOfWeek = checkInDate.getUTCDay();
      const weekOfYear = isoWeekOfYear(checkInDate);

      const monthC = cyc(month - 1, 12);
      const dowC = cyc(dayOfWeek, 7);
      const weekC = cyc(weekOfYear - 1, 52);

      const tf = timeFactorIndex.get(`${hotelId}|${isoDay}`);
      const season = tf ? tf.season : "shoulder";
      const holidayFlag = tf ? tf.holidayFlag : 0;
      const eventFlag = tf ? tf.eventFlag : 0;

      const inventory = inventoryById.get(rtId) || 0;
      const bookedRooms = dailyOccupancyIndex.get(`${rtId}|${isoDay}`) || 0;
      const availableRoomsCount = Math.max(0, inventory - bookedRooms);
      const occupancyRate = inventory > 0 ? Number(bookedRooms / inventory) : 0;

      const availability = {
        availableRooms: availableRoomsCount,
        occupancyRate,
      };

      const bookingCounts = bookingDayCountIndex.get(`${rtId}|${isoDay}`) || 0;

      const cancellationCounts =
        cancellationCountIndex.get(`${rtId}|${isoDay}`) || 0;

      const leadTimeDays = Math.max(
        0,
        Math.round((checkInDate - today) / MS_PER_DAY),
      );

      const bookingInLast7Days = previousWindowSum(
        bookingCountIndex,
        (day) => `${rtId}|${day}`,
        checkInDate,
        7,
      );
      const bookingVelocity = Number(bookingInLast7Days / 7.0);

      const daysToSellout =
        bookingVelocity > 0
          ? Number(availability.availableRooms / bookingVelocity)
          : horizon;

      const previous7dAvgPrice =
        previousWindowAverage(
          priceIndex,
          (day) => `${rtId}|${day}`,
          checkInDate,
          7,
        ) || rt.basePrice;

      const previous7dAvgOccupancy =
        previousWindowAverage(
          occupancyHistory,
          (day) => `${rtId}|${day}`,
          checkInDate,
          7,
        ) || 0.5;

      featureRows.push({
        hotel_id: hotelId,
        room_type_id: rtId,
        base_price: rt.basePrice,
        features: {
          room_type_cat: rt.category,
          day: checkInDate.getUTCDate(),
          month_sin: Number(monthC.sin),
          month_cos: Number(monthC.cos),
          year: checkInDate.getUTCFullYear(),
          day_of_week_sin: Number(dowC.sin),
          day_of_week_cos: Number(dowC.cos),
          week_of_year_sin: Number(weekC.sin),
          week_of_year_cos: Number(weekC.cos),
          lead_time_days: leadTimeDays,
          season,
          holiday_flag: holidayFlag,
          event_flag: eventFlag,
          booking_counts: bookingCounts,
          cancellation_counts: cancellationCounts,
          available_rooms: availability.availableRooms,
          occupancy_rate: availability.occupancyRate,
          booking_velocity: bookingVelocity,
          days_to_sellout: daysToSellout,
          previous_7d_avg_price: previous7dAvgPrice,
          previous_7d_avg_occupancy: previous7dAvgOccupancy,
        },
        check_in_date: isoDay,
      });
    }
  }

  return featureRows;
};

const archiveExpiredPredictions = async (today) => {
  const expired = await PricePrediction.find({
    predictionDate: { $lt: today },
  })
    .select("predictionDate predictedPrice roomType")
    .lean();

  if (expired.length === 0) return 0;

  const historyDocs = expired.map((p) => ({
    roomType: p.roomType,
    date: p.predictionDate,
    price: p.predictedPrice,
    source: "model",
  }));

  await PriceHistory.insertMany(historyDocs, { ordered: false });

  const expiredIds = expired.map((p) => p._id);
  await PricePrediction.deleteMany({ _id: { $in: expiredIds } });

  return expired.length;
};

const upsertPredictions = async (predictions) => {
  const operations = predictions.map((p) => ({
    updateOne: {
      filter: {
        roomType: new mongoose.Types.ObjectId(p.roomType),
        predictionDate: new Date(p.predictionDate),
      },
      update: {
        $set: {
          predictedPrice: p.predictedPrice,
          percentageChange: p.percentageChange,
          trend: p.trend,
          reasons: p.reasons,
        },
        $setOnInsert: {
          roomType: new mongoose.Types.ObjectId(p.roomType),
          predictionDate: new Date(p.predictionDate),
        },
      },
      upsert: true,
    },
  }));

  if (operations.length === 0) return { upserted: 0, modified: 0 };

  const result = await PricePrediction.bulkWrite(operations, {
    ordered: false,
  });

  return {
    upserted: result.upsertedCount,
    modified: result.modifiedCount,
  };
};

const runDailyPricePrediction = async (options = {}) => {
  const today = startOfUTCDay(options.today || new Date());
  const featureRows = await extractFeatures({ today, ...options });
  let data;
  try {
    const response = await axiosAPIs.post(
      "/model_predictions/price_prediction",
      { instances: featureRows },
    );
    data = response.data;
  } catch (err) {
    if (err.response && err.response.status === 422) {
      console.error("[price-prediction] FastAPI 422 validation errors:");
      console.error(JSON.stringify(err.response.data, null, 2));
      console.error(
        "[price-prediction] First instance sent:",
        JSON.stringify(featureRows[0], null, 2),
      );
    }
    throw err;
  }

  const predictions = data.predictions || [];
  const archivedCount = await archiveExpiredPredictions(today);
  const syncResult = await upsertPredictions(predictions);
  return {
    requestedAt: today.toISOString(),
    featuresSent: featureRows.length,
    predictionsReceived: predictions.length,
    archivedToHistory: archivedCount,
    upserted: syncResult.upserted,
    modified: syncResult.modified,
  };
};
const triggerPricePrediction = asyncHandler(async (req, res) => {
  res.status(202).json({
    message: "Price prediction cycle started in the background",
    startedAt: new Date().toISOString(),
  });

  runDailyPricePrediction()
    .then((summary) =>
      console.log("[price-prediction] Manual cycle done:", summary),
    )
    .catch((err) =>
      console.error("[price-prediction] Manual cycle failed:", err.message),
    );
});

/**
 * @desc Get price prediction by check-in date
 * @route /api/pricePredictions/hotels/:hotelId
 * @method GET
 * @access private
 * @query checkInDate
 */
const getPredictionsForRoomType = asyncHandler(async (req, res) => {
  const checkInDate = req.query.checkInDate
    ? new Date(req.query.checkInDate)
    : null;

  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel) {
    return res.status(404).json({ message: "Hotel not found" });
  }

  let predictions = await PricePrediction.find({
    predictionDate: checkInDate,
  })
    .populate({
      path: "roomType",
      select: "name basePrice hotel -_id",
      match: { hotel: hotel._id },
    })
    .sort({ predictionDate: 1 })
    .lean();

  predictions = predictions.filter((pred) => pred.roomType);

  if (!predictions.length) {
    return res
      .status(404)
      .json({ message: "Price Prediction by this date not found" });
  }

  res.status(200).json(predictions);
});
/**
 * @desc Owner accepts a price prediction -> applies it to the room type basePrice
 *       and records the change in PriceHistory as a manual decision.
 * @route /api/pricePredictions/:predictionId/accept
 * @method PATCH
 * @access private (owner)
 */
const acceptPricePrediction = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner)
    return res.status(404).json({ message: "Owner profile not found" });

  const prediction = await PricePrediction.findById(
    req.params.predictionId,
  ).populate({
    path: "roomType",
    select: "name basePrice hotel",
    populate: { path: "hotel", select: "owner name" },
  });

  if (!prediction)
    return res.status(404).json({ message: "Price prediction not found" });

  const roomType = prediction.roomType;
  if (!roomType || !roomType.hotel)
    return res.status(404).json({ message: "Room type or hotel not found" });

  if (roomType.hotel.owner.toString() !== owner._id.toString())
    return res
      .status(403)
      .json({ message: "You are not authorized to apply this prediction" });

  const previousPrice = roomType.basePrice;
  const newPrice = prediction.predictedPrice;

  await RoomType.findByIdAndUpdate(roomType._id, {
    $set: { basePrice: newPrice },
  });

  await new PriceHistory({
    roomType: roomType._id,
    date: startOfUTCDay(new Date()),
    price: newPrice,
    source: "manual",
  }).save();

  res.status(200).json({
    message: "Price prediction accepted and applied successfully",
    roomType: {
      _id: roomType._id,
      name: roomType.name,
      previousPrice,
      newPrice,
    },
    predictionDate: prediction.predictionDate,
  });
});

/**
 * @desc Owner rejects a price prediction -> no change is applied.
 *       The prediction is simply dismissed (it expires/archives on its own cycle).
 * @route /api/pricePredictions/:predictionId/reject
 * @method PATCH
 * @access private
 */
const rejectPricePrediction = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner)
    return res.status(404).json({ message: "Owner profile not found" });

  const prediction = await PricePrediction.findById(
    req.params.predictionId,
  ).populate({
    path: "roomType",
    select: "hotel",
    populate: { path: "hotel", select: "owner" },
  });

  if (!prediction)
    return res.status(404).json({ message: "Price prediction not found" });

  if (
    !prediction.roomType ||
    !prediction.roomType.hotel ||
    prediction.roomType.hotel.owner.toString() !== owner._id.toString()
  )
    return res
      .status(403)
      .json({ message: "You are not authorized to reject this prediction" });

  res.status(200).json({
    message: "Price prediction rejected. No change has been applied",
  });
});

module.exports = {
  extractFeatures,
  runDailyPricePrediction,
  archiveExpiredPredictions,
  upsertPredictions,
  triggerPricePrediction,
  getPredictionsForRoomType,
  acceptPricePrediction,
  rejectPricePrediction,
};
