const express = require("express");
const {
  createPriceHistory,
  getPriceHistory,
} = require("../controllers/priceHistoryController");
const { verifyTokenAndOwner } = require("../middlewares/verifyToken");

const router = express.Router();

// api/priceHistory/roomTypes/:roomTypeId
router
  .route("/roomTypes/:roomTypeId")
  .get(verifyTokenAndOwner, getPriceHistory)
  .post(verifyTokenAndOwner, createPriceHistory);

module.exports = router;
