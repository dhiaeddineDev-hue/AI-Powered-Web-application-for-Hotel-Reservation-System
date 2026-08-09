const express = require("express");
const {
  getMyFavorites,
  addFavorite,
  deleteFavorite,
} = require("../controllers/favoriteController");
const { verifyToken } = require("../middlewares/verifyToken");

const router = express.Router();
// api/favorites/me
router.get("/me", verifyToken, getMyFavorites);
// api/favorites/hotels/:hotelId
router
  .route("/hotels/:hotelId")
  .post(verifyToken, addFavorite)
  .delete(verifyToken, deleteFavorite);

module.exports = router;
