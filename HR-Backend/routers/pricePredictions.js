const express = require("express");
const {
  triggerPricePrediction,
  getPredictionsForRoomType,
  acceptPricePrediction,
  rejectPricePrediction,
} = require("../controllers/pricePredictionController");
const {
  verifyToken,
  verifyTokenAndOwner,
} = require("../middlewares/verifyToken");

const router = express.Router();

// api/pricePredictions/run
router.post("/run", triggerPricePrediction);
// api/pricePredictions/hotels/:hotelId
router.get("/hotels/:hotelId", verifyToken, getPredictionsForRoomType);
// api/pricePredictions/:predictionId/accept
router.patch(
  "/:predictionId/accept",
  verifyTokenAndOwner,
  acceptPricePrediction,
);
// api/pricePredictions/:predictionId/reject
router.patch(
  "/:predictionId/reject",
  verifyTokenAndOwner,
  rejectPricePrediction,
);
module.exports = router;
