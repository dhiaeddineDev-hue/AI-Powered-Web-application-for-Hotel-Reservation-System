const express = require("express");
const {
  getHotelRoomTypes,
  getRoomType,
  updateRoomType,
  deleteRoomType,
  createRoomType,
  getAvailableHotelRoomTypes,
} = require("../controllers/roomTypeController");
const {
  verifyTokenAndOwner,
  verifyToken,
} = require("../middlewares/verifyToken");
const { getAllReservations } = require("../controllers/reservationController");

const router = express.Router();
// api/roomTypes/hotels/:hotelId
router
  .route("/hotels/:hotelId")
  .get(verifyTokenAndOwner, getHotelRoomTypes)
  .post(verifyTokenAndOwner, createRoomType);
// api/roomTypes/hotels/:hotelId/available
router.get("/hotels/:hotelId/available", getAvailableHotelRoomTypes);
// api/roomTypes/:roomTypeId/hotels/:hotelId
router
  .route("/:roomTypeId/hotels/:hotelId")
  .get(verifyToken, getRoomType)
  .put(verifyTokenAndOwner, updateRoomType)
  .delete(verifyTokenAndOwner, deleteRoomType);

module.exports = router;
