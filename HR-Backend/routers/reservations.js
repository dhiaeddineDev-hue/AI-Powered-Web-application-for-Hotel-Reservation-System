const express = require("express");
const {
  getAllReservations,
  getHotelReservations,
  getMyReservations,
  createReservation,
  getReservation,
  updateReservation,
  checkInReservation,
  checkOutReservation,
  markNoShow,
  cancelReservation,
} = require("../controllers/reservationController");
const {
  verifyTokenAndAdmin,
  verifyTokenAndOwner,
  verifyToken,
} = require("../middlewares/verifyToken");

const router = express.Router();

// api/reservations
router.get("/", verifyTokenAndAdmin, getAllReservations);
// api/reservations/hotels/:hotelId
router.get("/hotels/:hotelId", verifyTokenAndOwner, getHotelReservations);
// api/reservations/me
router.get("/me", verifyToken, getMyReservations);
// api/reservations
router.post("/", verifyToken, createReservation);
// api/reservations/:reservId
router
  .route("/:reservId")
  .get(verifyToken, getReservation)
  .put(verifyToken, updateReservation);
// api/reservations/:reservId/checkIn
router.patch("/:reservId/checkIn", verifyTokenAndOwner, checkInReservation);
// api/reservations/:reservId/checkOut
router.patch("/:reservId/checkOut", verifyTokenAndOwner, checkOutReservation);
// api/reservations/:reservId/noShow
router.patch("/:reservId/noShow", verifyTokenAndOwner, markNoShow);
// api/reservations/:reservId/cancel
router.patch("/:reservId/cancel", verifyToken, cancelReservation);

module.exports = router;
