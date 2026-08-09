const express = require("express");
const upload = require("../middlewares/upload");
const {
  getAllHotels,
  getHotel,
  createHotel,
  updateMyHotel,
  deleteHotel,
  getMyHotel,
  searchHotels,
} = require("../controllers/hotelController");
const {
  verifyTokenAndAdmin,
  verifyTokenAndOwner,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/hotels
router
  .route("/")
  .get(getAllHotels)
  .post(verifyTokenAndAdmin, upload.array("images"), createHotel);
// api/hotels/me
router
  .route("/me")
  .get(verifyTokenAndOwner, getMyHotel)
  .put(verifyTokenAndOwner, upload.array("images"), updateMyHotel);
// api/hotels/search
router.get("/search", searchHotels);
// api/hotels/:hotelId
router
  .route("/:hotelId")
  .get(getHotel)
  .delete(verifyTokenAndAdmin, deleteHotel);

module.exports = router;
