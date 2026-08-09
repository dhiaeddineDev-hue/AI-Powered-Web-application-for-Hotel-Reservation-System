const express = require("express");
const {
  getHotelReviews,
  getMyReviews,
  createReview,
  updateReview,
  deleteReview,
} = require("../controllers/reviewController");
const { verifyToken } = require("../middlewares/verifyToken");

const router = express.Router();
// api/reviews//hotels/:hotelId
router.get("/hotels/:hotelId", getHotelReviews);
// api/reviews/hotels/:hotelId/reservations/:reservId
router.post(
  "/hotels/:hotelId/reservations/:reservId",
  verifyToken,
  createReview,
);
// api/reviews/me
router.get("/me", verifyToken, getMyReviews);
// api/reviews/:reviewId
router
  .route("/:reviewId")
  .put(verifyToken, updateReview)
  .delete(verifyToken, deleteReview);

module.exports = router;
