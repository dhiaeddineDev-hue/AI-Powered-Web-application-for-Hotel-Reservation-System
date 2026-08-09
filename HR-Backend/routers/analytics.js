const express = require("express");
const {
  getDashboardKpis,
  getDashboardCharts,
  getReservationsReport,
  getAdminKpis,
  getAdminCharts,
  getHotelPricePredictions,
  getHotelSentiment,
  getAdminReservationsReport,
  getAuthRecordsReport,
  getMyHotelPricePredictions,
  getMyHotelSentiment,
} = require("../controllers/analyticController");
const {
  verifyTokenAndOwner,
  verifyTokenAndAdmin,
} = require("../middlewares/verifyToken");

const router = express.Router();

// api/analytics/kpis
router.get("/kpis", verifyTokenAndOwner, getDashboardKpis);
// api/analytics/charts
router.get("/charts", verifyTokenAndOwner, getDashboardCharts);
// api/analytics/reports/reservations
router.get("/reports/reservations", verifyTokenAndOwner, getReservationsReport);
// api/analytics/myHotel/pricePredictions
router.get(
  "/myHotel/pricePredictions",
  verifyTokenAndOwner,
  getMyHotelPricePredictions,
);
// api/analytics/myHotel/sentiment
router.get("/myHotel/sentiment", verifyTokenAndOwner, getMyHotelSentiment);

// api/analytics/admin/kpis
router.get("/admin/kpis", verifyTokenAndAdmin, getAdminKpis);
// api/analytics/admin/charts
router.get("/admin/charts", verifyTokenAndAdmin, getAdminCharts);
// api/analytics/admin/pricePredictions/:hotelId
router.get(
  "/admin/pricePredictions/:hotelId",
  verifyTokenAndAdmin,
  getHotelPricePredictions,
);
// api/analytics/admin/sentiment/:hotelId
router.get("/admin/sentiment/:hotelId", verifyTokenAndAdmin, getHotelSentiment);
// api/analytics/admin/reports/reservations
router.get(
  "/admin/reports/reservations",
  verifyTokenAndAdmin,
  getAdminReservationsReport,
);
// api/analytics/admin/reports/authRecords
router.get(
  "/admin/reports/authRecords",
  verifyTokenAndAdmin,
  getAuthRecordsReport,
);

module.exports = router;
