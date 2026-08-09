const asyncHandler = require("express-async-handler");
const Favorite = require("../models/Favorite");
const { getHotelReviews } = require("./hotelController");
const { Hotel } = require("../models/Hotel");
const { Guest } = require("../models/Guest");

/**
 * @desc Get favorites of guest
 * @route /api/favorites/me
 * @method GET
 * @access private
 */
const getMyFavorites = asyncHandler(async (req, res) => {
  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });
  const favorites = await Favorite.find({ guest: guest._id }).populate({
    path: "hotel",
  });
  const favoritesWithHotels = await Promise.all(
    favorites.map(async (favorite) => {
      const hotelWithReview = await getHotelReviews(favorite.hotel);
      return { ...favorite._doc, hotel: hotelWithReview};
    }),
  );
  res.status(200).json({ favorites: favoritesWithHotels });
});
/**
 * @desc add a favorite
 * @route /api/favorites
 * @method POST
 * @access private
 */
const addFavorite = asyncHandler(async (req, res) => {
  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });
  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel)
    return res.status(404).json({ message: "Guest profile not found" });
  const newFavorite = new Favorite({
    guest: guest._id,
    hotel: hotel._id,
  });
  const result = await newFavorite.save();
  res.status(201).json({
    message: "New favorite has been added successfully",
    favorite: newFavorite,
  });
});
/**
 * @desc Delete a favorite
 * @route /api/favorites/hotels/:hotelId
 * @method DELETE
 * @access private
 */
const deleteFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findOne({
    hotel: req.params.hotelId,
  }).populate("guest");
  if (!favorite) return res.status(404).json({ message: "Favorite not found" });
  if (favorite.guest.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Favorite" });
  await Favorite.findByIdAndDelete(favorite._id);
  res.status(200).json({
    message: "Favorite has been deleted successfully",
  });
});

module.exports = {
  getMyFavorites,
  addFavorite,
  deleteFavorite,
};
