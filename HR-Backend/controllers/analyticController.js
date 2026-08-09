const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const { Hotel } = require("../models/Hotel");
const { RoomType } = require("../models/RoomType");
const { Reservation } = require("../models/Reservation");
const { Payment } = require("../models/Payment");
const { Owner } = require("../models/Owner");
const { Guest } = require("../models/Guest");
const PricePrediction = require("../models/PricePrediction");
const SentimentAnalyse = require("../models/SentimentAnalyse");
const AuthRecord = require("../models/AuthRecord");

const PLATFORM_COMMISSION_RATE = 0.1;

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const endOfDay = (d) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};
const daysBetween = (a, b) =>
  Math.max(1, Math.round((new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24)));
const ACTIVE_STATUSES = ["confirmed", "checked_in", "checked_out"];

/**
 * Resolve the authenticated owner and their hotel.
 * Returns { owner, hotel } or sends an error response and returns null.
 */
const resolveOwnerHotel = async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner) {
    res.status(404).json({ message: "Owner profile not found" });
    return null;
  }
  const hotel = await Hotel.findOne({ owner: owner._id });
  if (!hotel) {
    res.status(404).json({ message: "Hotel not found" });
    return null;
  }
  return { owner, hotel };
};

/**
 * @desc   Core KPIs for the owner's hotel dashboard
 * @route  /api/analytics/kpis
 * @method GET
 * @access private (owner)
 * @query  from, to  (default: last 30 days)
 */
const getDashboardKpis = asyncHandler(async (req, res) => {
  const resolved = await resolveOwnerHotel(req, res);
  if (!resolved) return;
  const { hotel } = resolved;
  const hotelId = hotel._id;

  const to = req.query.to ? endOfDay(req.query.to) : endOfDay(new Date());
  const from = req.query.from
    ? startOfDay(req.query.from)
    : startOfDay(addDays(to, -29));
  const rangeDays = daysBetween(from, to);

  const roomTypes = await RoomType.find({ hotel: hotelId }).select(
    "name basePrice totalInventory",
  );
  const totalInventory = roomTypes.reduce(
    (sum, rt) => sum + (rt.totalInventory || 0),
    0,
  );
  const roomTypeIds = roomTypes.map((rt) => rt._id);

  const reservations = await Reservation.find({
    hotel: hotelId,
    createdAt: { $gte: from, $lte: to },
  })
    .select(
      "status pricePerNight totalPrice numberOfRooms checkInDate checkOutDate createdAt cancelledAt guest roomType",
    )
    .lean();

  const totalBookings = reservations.length;
  const confirmedBookings = reservations.filter((r) =>
    ACTIVE_STATUSES.includes(r.status),
  ).length;
  const cancelledBookings = reservations.filter(
    (r) => r.status === "cancelled",
  ).length;
  const noShowBookings = reservations.filter(
    (r) => r.status === "no_show",
  ).length;

  const activeReservations = reservations.filter((r) =>
    ACTIVE_STATUSES.includes(r.status),
  );
  const totalRevenue = activeReservations.reduce(
    (sum, r) => sum + (r.totalPrice || 0),
    0,
  );

  let roomNightsSold = 0;
  let totalStayNights = 0;
  for (const r of activeReservations) {
    const nights = daysBetween(r.checkInDate, r.checkOutDate);
    roomNightsSold += nights * (r.numberOfRooms || 1);
    totalStayNights += nights;
  }
  const availableRoomNights = totalInventory * rangeDays;
  const occupancyRate =
    availableRoomNights > 0 ? (roomNightsSold / availableRoomNights) * 100 : 0;

  const adr = roomNightsSold > 0 ? totalRevenue / roomNightsSold : 0;
  const revPar =
    availableRoomNights > 0 ? totalRevenue / availableRoomNights : 0;

  const averageStayDuration =
    activeReservations.length > 0
      ? totalStayNights / activeReservations.length
      : 0;

  const todayStart = startOfDay(new Date());
  const todayEnd = endOfDay(new Date());
  const checkInsToday = await Reservation.countDocuments({
    hotel: hotelId,
    status: { $in: ["confirmed", "checked_in"] },
    checkInDate: { $gte: todayStart, $lte: todayEnd },
  });
  const checkOutsToday = await Reservation.countDocuments({
    hotel: hotelId,
    status: { $in: ["checked_in", "checked_out"] },
    checkOutDate: { $gte: todayStart, $lte: todayEnd },
  });

  const allHotelReservationIds = await Reservation.find({
    hotel: hotelId,
  }).distinct("_id");
  const payments = await Payment.find({
    reservation: { $in: allHotelReservationIds },
    createdAt: { $gte: from, $lte: to },
  })
    .select("status amount method paymentDate reservation")
    .lean();

  const paidInvoices = payments.filter((p) => p.status === "paid").length;
  const pendingPayments = payments.filter((p) => p.status === "unpaid").length;
  const pendingPaymentsAmount = payments
    .filter((p) => p.status === "unpaid")
    .reduce((sum, p) => sum + (p.amount || 0), 0);

  const estimatedProfit = totalRevenue * 0.7;

  const guestCounts = await Reservation.aggregate([
    { $match: { hotel: new mongoose.Types.ObjectId(hotelId) } },
    { $group: { _id: "$guest", count: { $sum: 1 } } },
  ]);
  const totalUniqueGuests = guestCounts.length;
  const repeatGuests = guestCounts.filter((g) => g.count > 1).length;
  const repeatGuestsRate =
    totalUniqueGuests > 0 ? (repeatGuests / totalUniqueGuests) * 100 : 0;

  const revenueByRoomType = {};
  for (const r of activeReservations) {
    const key = r.roomType?.toString();
    if (!key) continue;
    revenueByRoomType[key] =
      (revenueByRoomType[key] || 0) + (r.totalPrice || 0);
  }
  let topRoomType = null;
  let topRoomTypeRevenue = 0;
  for (const rt of roomTypes) {
    const rev = revenueByRoomType[rt._id.toString()] || 0;
    if (rev > topRoomTypeRevenue) {
      topRoomTypeRevenue = rev;
      topRoomType = rt.name;
    }
  }

  const prevTo = addDays(from, -1);
  const prevFrom = addDays(prevTo, -(rangeDays - 1));
  const prevReservations = await Reservation.find({
    hotel: hotelId,
    status: { $in: ACTIVE_STATUSES },
    createdAt: { $gte: startOfDay(prevFrom), $lte: endOfDay(prevTo) },
  })
    .select("totalPrice")
    .lean();
  const prevRevenue = prevReservations.reduce(
    (sum, r) => sum + (r.totalPrice || 0),
    0,
  );
  const monthlyGrowthRate =
    prevRevenue > 0
      ? ((totalRevenue - prevRevenue) / prevRevenue) * 100
      : totalRevenue > 0
        ? 100
        : 0;

  res.status(200).json({
    range: { from, to, days: rangeDays },
    kpis: {
      totalRevenue: Math.round(totalRevenue),
      estimatedProfit: Math.round(estimatedProfit),
      occupancyRate: Number(occupancyRate.toFixed(1)),
      adr: Number(adr.toFixed(2)),
      revPar: Number(revPar.toFixed(2)),
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      noShowBookings,
      checkInsToday,
      checkOutsToday,
      averageStayDuration: Number(averageStayDuration.toFixed(1)),
      pendingPayments,
      pendingPaymentsAmount: Math.round(pendingPaymentsAmount),
      paidInvoices,
      repeatGuestsRate: Number(repeatGuestsRate.toFixed(1)),
      topRoomType: topRoomType || "—",
      topRoomTypeRevenue: Math.round(topRoomTypeRevenue),
      monthlyGrowthRate: Number(monthlyGrowthRate.toFixed(1)),
    },
  });
});

/**
 * @desc   Time-series + distribution data for dashboard charts
 * @route  /api/analytics/charts
 * @method GET
 * @access private (owner)
 * @query  from, to, granularity (default day)
 */
const getDashboardCharts = asyncHandler(async (req, res) => {
  const resolved = await resolveOwnerHotel(req, res);
  if (!resolved) return;
  const { hotel } = resolved;
  const hotelId = new mongoose.Types.ObjectId(hotel._id);

  const to = req.query.to ? endOfDay(req.query.to) : endOfDay(new Date());
  const from = req.query.from
    ? startOfDay(req.query.from)
    : startOfDay(addDays(to, -29));

  const granularity = ["day", "week", "month"].includes(req.query.granularity)
    ? req.query.granularity
    : "day";
  const dateFormat =
    granularity === "month"
      ? "%Y-%m"
      : granularity === "week"
        ? "%G-W%V"
        : "%Y-%m-%d";

  const trend = await Reservation.aggregate([
    {
      $match: {
        hotel: hotelId,
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        period: "$_id",
        revenue: { $round: ["$revenue", 0] },
        bookings: 1,
      },
    },
  ]);

  const cancellationsTrend = await Reservation.aggregate([
    {
      $match: {
        hotel: hotelId,
        status: "cancelled",
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
        cancellations: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, period: "$_id", cancellations: 1 } },
  ]);

  const statusDistribution = await Reservation.aggregate([
    {
      $match: { hotel: hotelId, createdAt: { $gte: from, $lte: to } },
    },
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $project: { _id: 0, status: "$_id", count: 1 } },
  ]);

  const revenueByRoomType = await Reservation.aggregate([
    {
      $match: {
        hotel: hotelId,
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: "$roomType",
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "roomtypes",
        localField: "_id",
        foreignField: "_id",
        as: "rt",
      },
    },
    { $unwind: "$rt" },
    {
      $project: {
        _id: 0,
        roomType: "$rt.name",
        revenue: { $round: ["$revenue", 0] },
        bookings: 1,
      },
    },
    { $sort: { revenue: -1 } },
  ]);

  const topRooms = [...revenueByRoomType]
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 5);

  const hotelReservationIds = await Reservation.find({
    hotel: hotelId,
  }).distinct("_id");
  const paymentMethodDistribution = await Payment.aggregate([
    {
      $match: {
        reservation: { $in: hotelReservationIds },
        createdAt: { $gte: from, $lte: to },
      },
    },
    { $group: { _id: "$method", count: { $sum: 1 } } },
    { $project: { _id: 0, method: "$_id", count: 1 } },
  ]);

  const guestSegmentDistribution = await Reservation.aggregate([
    {
      $match: {
        hotel: hotelId,
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: "$isForWork",
        count: { $sum: 1 },
      },
    },
    {
      $project: {
        _id: 0,
        segment: {
          $cond: [{ $eq: ["$_id", true] }, "Business", "Leisure"],
        },
        count: 1,
      },
    },
  ]);

  const occupancyTrend = await Reservation.aggregate([
    {
      $match: {
        hotel: hotelId,
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$checkInDate" } },
        roomsBooked: { $sum: "$numberOfRooms" },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, period: "$_id", roomsBooked: 1 } },
  ]);

  res.status(200).json({
    range: { from, to, granularity },
    charts: {
      revenueTrend: trend,
      bookingsTrend: trend,
      occupancyTrend,
      cancellationsTrend,
      statusDistribution,
      revenueByRoomType,
      topRooms,
      paymentMethodDistribution,
      guestSegmentDistribution,
    },
  });
});

/**
 * @desc   Reservation logs report (compact) for the owner's hotel
 * @route  /api/analytics/reports/reservations
 * @method GET
 * @access private (owner)
 * @query  from, to, limit (default 50)
 */
const getReservationsReport = asyncHandler(async (req, res) => {
  const resolved = await resolveOwnerHotel(req, res);
  if (!resolved) return;
  const { hotel } = resolved;

  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
  const match = { hotel: hotel._id };
  if (req.query.from || req.query.to) {
    match.createdAt = {};
    if (req.query.from) match.createdAt.$gte = startOfDay(req.query.from);
    if (req.query.to) match.createdAt.$lte = endOfDay(req.query.to);
  }

  const reservations = await Reservation.find(match)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate({
      path: "guest",
      select: "user",
      populate: { path: "user", select: "firstName lastName profileImage" },
    })
    .populate({ path: "roomType", select: "name" })
    .select("status createdAt totalPrice guest roomType checkInDate")
    .lean();

  const logs = reservations.map((r) => {
    const user = r.guest?.user || {};
    return {
      reservationId: r._id,
      fullName:
        `${user.firstName || ""} ${user.lastName || ""}`.trim() || "Guest",
      profileImage: user.profileImage,
      roomType: r.roomType?.name || "—",
      status: r.status,
      totalPrice: r.totalPrice || 0,
      checkInDate: r.checkInDate,
      createdAt: r.createdAt,
    };
  });

  res.status(200).json({ count: logs.length, logs });
});
/**
 * @desc   Price predictions for the owner's hotel across a rolling year
 * @route  /api/analytics/myHotel/pricePredictions
 * @method GET
 * @access private (owner)
 * @query  from (default: today)
 */
const getMyHotelPricePredictions = asyncHandler(async (req, res) => {
  const resolved = await resolveOwnerHotel(req, res);
  if (!resolved) return;
  const { hotel } = resolved;

  const windowStart = req.query.from
    ? startOfDay(req.query.from)
    : startOfDay(new Date());
  const windowEnd = endOfDay(
    new Date(
      windowStart.getFullYear() + 1,
      windowStart.getMonth(),
      windowStart.getDate(),
    ),
  );

  const roomTypes = await RoomType.find({ hotel: hotel._id }).select("name");
  const roomTypeIds = roomTypes.map((rt) => rt._id);
  const roomTypeNameById = {};
  roomTypes.forEach((rt) => {
    roomTypeNameById[rt._id.toString()] = rt.name;
  });

  const predictions = await PricePrediction.aggregate([
    {
      $match: {
        roomType: { $in: roomTypeIds },
        predictionDate: { $gte: windowStart, $lte: windowEnd },
      },
    },
    {
      $group: {
        _id: {
          roomType: "$roomType",
          month: {
            $dateToString: { format: "%Y-%m", date: "$predictionDate" },
          },
        },
        avgPrice: { $avg: "$predictedPrice" },
      },
    },
    { $sort: { "_id.month": 1 } },
  ]);

  const seriesMap = {};
  for (const p of predictions) {
    const rtId = p._id.roomType.toString();
    const name = roomTypeNameById[rtId] || "Room";
    if (!seriesMap[rtId]) seriesMap[rtId] = { roomType: name, points: [] };
    seriesMap[rtId].points.push({
      month: p._id.month,
      price: Number(p.avgPrice.toFixed(2)),
    });
  }

  res.status(200).json({
    from: windowStart,
    to: windowEnd,
    series: Object.values(seriesMap),
  });
});

/**
 * @desc   Sentiment distribution for the owner's hotel (dominant class per review)
 * @route  /api/analytics/myHotel/sentiment
 * @method GET
 * @access private (owner)
 */
const getMyHotelSentiment = asyncHandler(async (req, res) => {
  const resolved = await resolveOwnerHotel(req, res);
  if (!resolved) return;
  const { hotel } = resolved;

  const reviews = await Reservation.db
    .collection("reviews")
    .find({ hotel: new mongoose.Types.ObjectId(hotel._id) })
    .project({ _id: 1 })
    .toArray();
  const reviewIds = reviews.map((r) => r._id);

  if (reviewIds.length === 0) {
    return res.status(200).json({
      distribution: [
        { sentiment: "positive", count: 0 },
        { sentiment: "neutral", count: 0 },
        { sentiment: "negative", count: 0 },
      ],
      total: 0,
    });
  }

  const analyses = await SentimentAnalyse.find({
    review: { $in: reviewIds },
  })
    .select("positiveClass negativeClass neutralClass")
    .lean();

  const counts = { positive: 0, neutral: 0, negative: 0 };
  for (const a of analyses) {
    const scores = [
      { key: "positive", score: a.positiveClass?.score || 0 },
      { key: "neutral", score: a.neutralClass?.score || 0 },
      { key: "negative", score: a.negativeClass?.score || 0 },
    ];
    const dominant = scores.reduce((max, cur) =>
      cur.score > max.score ? cur : max,
    );
    counts[dominant.key] += 1;
  }

  res.status(200).json({
    distribution: [
      { sentiment: "positive", count: counts.positive },
      { sentiment: "neutral", count: counts.neutral },
      { sentiment: "negative", count: counts.negative },
    ],
    total: analyses.length,
  });
});
/**
 * @desc   Platform-wide KPIs for the admin dashboard
 * @route  /api/analytics/admin/kpis
 * @method GET
 * @access private (admin)
 * @query  from, to (default: last 30 days)
 */
const getAdminKpis = asyncHandler(async (req, res) => {
  const to = req.query.to ? endOfDay(req.query.to) : endOfDay(new Date());
  const from = req.query.from
    ? startOfDay(req.query.from)
    : startOfDay(addDays(to, -29));
  const rangeDays = daysBetween(from, to);
  const [totalHotels, totalOwners, totalGuests] = await Promise.all([
    Hotel.countDocuments({}),
    Owner.countDocuments({}),
    Guest.countDocuments({}),
  ]);
  const inventoryAgg = await RoomType.aggregate([
    { $group: { _id: null, totalInventory: { $sum: "$totalInventory" } } },
  ]);
  const totalInventory = inventoryAgg[0]?.totalInventory || 0;
  const reservations = await Reservation.find({
    createdAt: { $gte: from, $lte: to },
  })
    .select(
      "status totalPrice numberOfRooms checkInDate checkOutDate createdAt hotel guest",
    )
    .lean();

  const totalBookings = reservations.length;
  const activeReservations = reservations.filter((r) =>
    ACTIVE_STATUSES.includes(r.status),
  );
  const cancelledBookings = reservations.filter(
    (r) => r.status === "cancelled",
  ).length;

  const totalRevenue = activeReservations.reduce(
    (sum, r) => sum + (r.totalPrice || 0),
    0,
  );
  const platformCommission = totalRevenue * PLATFORM_COMMISSION_RATE;
  const averageBookingValue =
    activeReservations.length > 0
      ? totalRevenue / activeReservations.length
      : 0;
  const cancellationRate =
    totalBookings > 0 ? (cancelledBookings / totalBookings) * 100 : 0;
  let roomNightsSold = 0;
  for (const r of activeReservations) {
    const nights = daysBetween(r.checkInDate, r.checkOutDate);
    roomNightsSold += nights * (r.numberOfRooms || 1);
  }
  const availableRoomNights = totalInventory * rangeDays;
  const occupancyRate =
    availableRoomNights > 0 ? (roomNightsSold / availableRoomNights) * 100 : 0;
  const averageAdr = roomNightsSold > 0 ? totalRevenue / roomNightsSold : 0;
  const activeHotelIds = new Set(
    reservations.map((r) => r.hotel?.toString()).filter(Boolean),
  );
  const activeHotels = activeHotelIds.size;
  const [newGuests, newOwners] = await Promise.all([
    Guest.countDocuments({ createdAt: { $gte: from, $lte: to } }),
    Owner.countDocuments({ createdAt: { $gte: from, $lte: to } }),
  ]);
  const newUsers = newGuests + newOwners;
  const pendingPaymentsAgg = await Payment.aggregate([
    { $match: { status: "unpaid", createdAt: { $gte: from, $lte: to } } },
    { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: "$amount" } } },
  ]);
  const pendingPayments = pendingPaymentsAgg[0]?.count || 0;
  const pendingPaymentsAmount = pendingPaymentsAgg[0]?.amount || 0;
  const prevTo = addDays(from, -1);
  const prevFrom = addDays(prevTo, -(rangeDays - 1));
  const prevReservations = await Reservation.find({
    status: { $in: ACTIVE_STATUSES },
    createdAt: { $gte: startOfDay(prevFrom), $lte: endOfDay(prevTo) },
  })
    .select("totalPrice")
    .lean();
  const prevRevenue = prevReservations.reduce(
    (sum, r) => sum + (r.totalPrice || 0),
    0,
  );
  const monthlyGrowthRate =
    prevRevenue > 0
      ? ((totalRevenue - prevRevenue) / prevRevenue) * 100
      : totalRevenue > 0
        ? 100
        : 0;

  res.status(200).json({
    range: { from, to, days: rangeDays },
    kpis: {
      totalRevenue: Math.round(totalRevenue),
      platformCommission: Math.round(platformCommission),
      totalBookings,
      totalHotels,
      totalOwners,
      totalGuests,
      activeHotels,
      occupancyRate: Number(occupancyRate.toFixed(1)),
      averageAdr: Number(averageAdr.toFixed(2)),
      cancellationRate: Number(cancellationRate.toFixed(1)),
      averageBookingValue: Math.round(averageBookingValue),
      newUsers,
      newGuests,
      newOwners,
      pendingPayments,
      pendingPaymentsAmount: Math.round(pendingPaymentsAmount),
      monthlyGrowthRate: Number(monthlyGrowthRate.toFixed(1)),
    },
  });
});

/**
 * @desc   Platform-wide charts for the admin dashboard
 * @route  /api/analytics/admin/charts
 * @method GET
 * @access private (admin)
 * @query  from, to, granularity default day)
 */
const getAdminCharts = asyncHandler(async (req, res) => {
  const to = req.query.to ? endOfDay(req.query.to) : endOfDay(new Date());
  const from = req.query.from
    ? startOfDay(req.query.from)
    : startOfDay(addDays(to, -29));

  const granularity = ["day", "week", "month"].includes(req.query.granularity)
    ? req.query.granularity
    : "day";
  const dateFormat =
    granularity === "month"
      ? "%Y-%m"
      : granularity === "week"
        ? "%G-W%V"
        : "%Y-%m-%d";

  const trend = await Reservation.aggregate([
    {
      $match: {
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        period: "$_id",
        revenue: { $round: ["$revenue", 0] },
        bookings: 1,
      },
    },
  ]);

  const cancellationsTrend = await Reservation.aggregate([
    {
      $match: { status: "cancelled", createdAt: { $gte: from, $lte: to } },
    },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
        cancellations: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, period: "$_id", cancellations: 1 } },
  ]);

  const guestGrowth = await Guest.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, period: "$_id", count: 1 } },
  ]);
  const ownerGrowth = await Owner.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to } } },
    {
      $group: {
        _id: { $dateToString: { format: dateFormat, date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    { $project: { _id: 0, period: "$_id", count: 1 } },
  ]);

  const statusDistribution = await Reservation.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to } } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
    { $project: { _id: 0, status: "$_id", count: 1 } },
  ]);

  const paymentMethodDistribution = await Payment.aggregate([
    { $match: { createdAt: { $gte: from, $lte: to } } },
    { $group: { _id: "$method", count: { $sum: 1 } } },
    { $project: { _id: 0, method: "$_id", count: 1 } },
  ]);

  const guestSegmentDistribution = await Reservation.aggregate([
    {
      $match: {
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    { $group: { _id: "$isForWork", count: { $sum: 1 } } },
    {
      $project: {
        _id: 0,
        segment: { $cond: [{ $eq: ["$_id", true] }, "Business", "Leisure"] },
        count: 1,
      },
    },
  ]);

  const topHotels = await Reservation.aggregate([
    {
      $match: {
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $group: {
        _id: "$hotel",
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 8 },
    {
      $lookup: {
        from: "hotels",
        localField: "_id",
        foreignField: "_id",
        as: "hotel",
      },
    },
    { $unwind: "$hotel" },
    {
      $project: {
        _id: 0,
        hotel: "$hotel.name",
        country: "$hotel.country",
        revenue: { $round: ["$revenue", 0] },
        bookings: 1,
      },
    },
  ]);

  const topOwners = await Reservation.aggregate([
    {
      $match: {
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $lookup: {
        from: "hotels",
        localField: "hotel",
        foreignField: "_id",
        as: "hotel",
      },
    },
    { $unwind: "$hotel" },
    {
      $group: {
        _id: "$hotel.owner",
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 8 },
    {
      $lookup: {
        from: "owners",
        localField: "_id",
        foreignField: "_id",
        as: "owner",
      },
    },
    { $unwind: "$owner" },
    {
      $lookup: {
        from: "users",
        localField: "owner.user",
        foreignField: "_id",
        as: "ownerUser",
      },
    },
    { $unwind: "$ownerUser" },
    {
      $project: {
        _id: 0,
        owner: {
          $trim: {
            input: {
              $concat: [
                { $ifNull: ["$ownerUser.firstName", ""] },
                " ",
                { $ifNull: ["$ownerUser.lastName", ""] },
              ],
            },
          },
        },
        revenue: { $round: ["$revenue", 0] },
        bookings: 1,
      },
    },
  ]);

  const byCountry = await Reservation.aggregate([
    {
      $match: {
        status: { $in: ACTIVE_STATUSES },
        createdAt: { $gte: from, $lte: to },
      },
    },
    {
      $lookup: {
        from: "hotels",
        localField: "hotel",
        foreignField: "_id",
        as: "hotel",
      },
    },
    { $unwind: "$hotel" },
    {
      $group: {
        _id: "$hotel.country",
        revenue: { $sum: "$totalPrice" },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { revenue: -1 } },
    {
      $project: {
        _id: 0,
        country: "$_id",
        revenue: { $round: ["$revenue", 0] },
        bookings: 1,
      },
    },
  ]);

  const hotelsPerCountry = await Hotel.aggregate([
    { $group: { _id: "$country", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, country: "$_id", count: 1 } },
  ]);

  res.status(200).json({
    range: { from, to, granularity },
    charts: {
      revenueTrend: trend,
      bookingsTrend: trend,
      cancellationsTrend,
      userGrowth: { guests: guestGrowth, owners: ownerGrowth },
      statusDistribution,
      paymentMethodDistribution,
      guestSegmentDistribution,
      topHotels,
      topOwners,
      revenueByCountry: byCountry,
      bookingsByCountry: byCountry,
      hotelsPerCountry,
    },
  });
});

/**
 * @desc   Price predictions for one hotel across a rolling year (per room type)
 * @route  /api/analytics/admin/pricePredictions/:hotelId
 * @method GET
 * @access private (admin)
 * @query  from (optional ISO date — default: today). Window is 12 months from `from`.
 */
const getHotelPricePredictions = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;

  const windowStart = req.query.from
    ? startOfDay(req.query.from)
    : startOfDay(new Date());
  const windowEnd = endOfDay(
    new Date(
      windowStart.getFullYear() + 1,
      windowStart.getMonth(),
      windowStart.getDate(),
    ),
  );

  const roomTypes = await RoomType.find({ hotel: hotelId }).select("name");
  const roomTypeIds = roomTypes.map((rt) => rt._id);
  const roomTypeNameById = {};
  roomTypes.forEach((rt) => {
    roomTypeNameById[rt._id.toString()] = rt.name;
  });

  const predictions = await PricePrediction.aggregate([
    {
      $match: {
        roomType: { $in: roomTypeIds },
        predictionDate: { $gte: windowStart, $lte: windowEnd },
      },
    },
    {
      $group: {
        _id: {
          roomType: "$roomType",
          month: {
            $dateToString: { format: "%Y-%m", date: "$predictionDate" },
          },
        },
        avgPrice: { $avg: "$predictedPrice" },
      },
    },
    { $sort: { "_id.month": 1 } },
  ]);

  const seriesMap = {};
  for (const p of predictions) {
    const rtId = p._id.roomType.toString();
    const name = roomTypeNameById[rtId] || "Room";
    if (!seriesMap[rtId]) seriesMap[rtId] = { roomType: name, points: [] };
    seriesMap[rtId].points.push({
      month: p._id.month,
      price: Number(p.avgPrice.toFixed(2)),
    });
  }

  res.status(200).json({
    from: windowStart,
    to: windowEnd,
    series: Object.values(seriesMap),
  });
});
/**
 * @desc   Sentiment distribution for one hotel (dominant class per review)
 * @route  /api/analytics/admin/sentiment/:hotelId
 * @method GET
 * @access private (admin)
 */
const getHotelSentiment = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;

  const reviews = await Reservation.db
    .collection("reviews")
    .find({ hotel: new mongoose.Types.ObjectId(hotelId) })
    .project({ _id: 1 })
    .toArray();
  const reviewIds = reviews.map((r) => r._id);

  if (reviewIds.length === 0) {
    return res.status(200).json({
      distribution: [
        { sentiment: "positive", count: 0 },
        { sentiment: "neutral", count: 0 },
        { sentiment: "negative", count: 0 },
      ],
      total: 0,
    });
  }

  const analyses = await SentimentAnalyse.find({
    review: { $in: reviewIds },
  })
    .select("positiveClass negativeClass neutralClass")
    .lean();

  const counts = { positive: 0, neutral: 0, negative: 0 };
  for (const a of analyses) {
    const scores = [
      { key: "positive", score: a.positiveClass?.score || 0 },
      { key: "neutral", score: a.neutralClass?.score || 0 },
      { key: "negative", score: a.negativeClass?.score || 0 },
    ];
    const dominant = scores.reduce((max, cur) =>
      cur.score > max.score ? cur : max,
    );
    counts[dominant.key] += 1;
  }

  res.status(200).json({
    distribution: [
      { sentiment: "positive", count: counts.positive },
      { sentiment: "neutral", count: counts.neutral },
      { sentiment: "negative", count: counts.negative },
    ],
    total: analyses.length,
  });
});

/**
 * @desc   Recent reservations log across the whole platform
 * @route  /api/analytics/admin/reports/reservations
 * @method GET
 * @access private (admin)
 * @query  from, to, limit (default 50)
 */
const getAdminReservationsReport = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
  const match = {};
  if (req.query.from || req.query.to) {
    match.createdAt = {};
    if (req.query.from) match.createdAt.$gte = startOfDay(req.query.from);
    if (req.query.to) match.createdAt.$lte = endOfDay(req.query.to);
  }

  const reservations = await Reservation.find(match)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate({
      path: "guest",
      select: "user",
      populate: { path: "user", select: "firstName lastName" },
    })
    .populate({
      path: "hotel",
      select: "name owner",
      populate: {
        path: "owner",
        select: "user",
        populate: { path: "user", select: "firstName lastName" },
      },
    })
    .select("status createdAt totalPrice guest hotel")
    .lean();

  const logs = reservations.map((r) => {
    const guestUser = r.guest?.user || {};
    const ownerUser = r.hotel?.owner?.user || {};
    return {
      reservationId: r._id,
      guestName:
        `${guestUser.firstName || ""} ${guestUser.lastName || ""}`.trim() ||
        "Guest",
      hotel: r.hotel?.name || "—",
      ownerName:
        `${ownerUser.firstName || ""} ${ownerUser.lastName || ""}`.trim() ||
        "Unassigned",
      status: r.status,
      totalPrice: r.totalPrice || 0,
      createdAt: r.createdAt,
    };
  });

  res.status(200).json({ count: logs.length, logs });
});

/**
 * @desc   Recent authentication records (sign-up / login / logout)
 * @route  /api/analytics/admin/reports/authRecords
 * @method GET
 * @access private (admin)
 * @query  limit (default 50), status (optional filter)
 */
const getAuthRecordsReport = asyncHandler(async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
  const match = {};
  if (
    req.query.status &&
    ["signUp", "login", "logout"].includes(req.query.status)
  ) {
    match.status = req.query.status;
  }

  const records = await AuthRecord.find(match)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate({
      path: "user",
      select: "firstName lastName email profileImage type",
    })
    .lean();

  const logs = records.map((rec) => {
    const u = rec.user || {};
    return {
      recordId: rec._id,
      fullName:
        `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Unknown user",
      email: u.email || "—",
      profileImage: u.profileImage || "",
      userType: u.type || "—",
      status: rec.status,
      createdAt: rec.createdAt,
    };
  });

  res.status(200).json({ count: logs.length, logs });
});

module.exports = {
  getDashboardKpis,
  getDashboardCharts,
  getReservationsReport,
  getMyHotelPricePredictions,
  getMyHotelSentiment,
  getAdminKpis,
  getAdminCharts,
  getHotelPricePredictions,
  getHotelSentiment,
  getAdminReservationsReport,
  getAuthRecordsReport,
};
