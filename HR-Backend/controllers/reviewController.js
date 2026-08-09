const asyncHandler = require("express-async-handler");
const {
  Review,
  validationCreateReview,
  validationUpdateReview,
} = require("../models/Review");
const { Hotel } = require("../models/Hotel");
const { Reservation } = require("../models/Reservation");
const { Guest } = require("../models/Guest");
const SentimentAnalyse = require("../models/SentimentAnalyse");
const {
  createSentimentForReview,
  refreshSentimentForReview,
  findSentimentByReview,
} = require("./sentimentAnalyseController");

const attachSentiment = async (reviews) =>
  Promise.all(
    reviews.map(async (review) => {
      const sentiment = await findSentimentByReview(review._id);
      return { ...review._doc, sentimentAnalyse: sentiment };
    }),
  );

/**
 * @desc Get all hotel reviews
 * @route /api/reviews/hotels/:hotelId
 * @method GET
 * @access public
 */
const getHotelReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ hotel: req.params.hotelId })
    .populate({
      path: "guest",
      select: "country city",
      populate: { path: "user", select: "username profileImage" },
    })
    .populate({
      path: "reservation",
      select: "roomType checkInDate checkOutDate adults children",
      populate: { path: "roomType", select: "name" },
    });
  if (!reviews || reviews.length === 0) return res.status(404);
  const reviewsWithSentiment = await attachSentiment(reviews);
  res.status(200).json({ reviews: reviewsWithSentiment });
});

/**
 * @desc Get reviews of the logged-in guest
 * @route /api/reviews/me
 * @method GET
 * @access public
 */
const getMyReviews = asyncHandler(async (req, res) => {
  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const reviews = await Review.find({ guest: guest._id })
    .populate("hotel", "name address city country images")
    .populate({
      path: "reservation",
      select: "roomType",
      populate: { path: "roomType", select: "name beds -_id" },
    });
  const reviewsWithSentiment = await attachSentiment(reviews);
  res.status(200).json({ reviews: reviewsWithSentiment });
});

/**
 * @desc Create a review
 * @route /api/reviews/hotels/:hotelId/reservations/:reservId
 * @method POST
 * @access public
 */
const createReview = asyncHandler(async (req, res) => {
  const { error } = validationCreateReview(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel) return res.status(404).json({ message: "Hotel not found" });

  const reservation = await Reservation.findById(req.params.reservId);
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });
  if (reservation.guest.toString() !== guest._id.toString())
    return res
      .status(403)
      .json({ message: "You are not authorized to review this reservation" });
  if (reservation.status !== "checked_out")
    return res
      .status(400)
      .json({ message: "You cannot create a review until your stay is over" });

  const newReview = new Review({
    comment: req.body.comment,
    starRating: req.body.starRating,
    staffRating: req.body.staffRating,
    facilitiesRating: req.body.facilitiesRating,
    cleanlinessRating: req.body.cleanlinessRating,
    locationRating: req.body.locationRating,
    comfortRating: req.body.comfortRating,
    valueForManyRating: req.body.valueForManyRating,
    hotel: hotel._id,
    guest: guest._id,
    reservation: reservation._id,
  });
  const result = await newReview.save();
  try {
    await createSentimentForReview(result._id, result.comment);
  } catch (err) {
    console.error(
      "Sentiment analysis failed for review",
      result._id,
      err.message,
    );
  }

  res.status(201).json({
    message: "Your review has been created successfully",
    review: result,
  });
});

/**
 * @desc Update a review
 * @route /api/reviews/:reviewId
 * @method PUT
 * @access public
 */
const updateReview = asyncHandler(async (req, res) => {
  const { error } = validationUpdateReview(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  const review = await Review.findById(req.params.reviewId).populate(
    "guest",
    "user",
  );
  if (!review) return res.status(404).json({ message: "Review not found" });
  if (review.guest?.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Review" });

  review.comment = req.body.comment;
  review.starRating = req.body.starRating;
  review.staffRating = req.body.staffRating;
  review.facilitiesRating = req.body.facilitiesRating;
  review.cleanlinessRating = req.body.cleanlinessRating;
  review.locationRating = req.body.locationRating;
  review.comfortRating = req.body.comfortRating;
  review.valueForManyRating = req.body.valueForManyRating;
  const updatedReview = await review.save();

  try {
    await refreshSentimentForReview(updatedReview._id, updatedReview.comment);
  } catch (err) {
    console.error(
      "Sentiment refresh failed for review",
      updatedReview._id,
      err.message,
    );
  }

  res.status(200).json({
    message: "Review has been updated successfully",
    review: updatedReview,
  });
});

/**
 * @desc Delete a review
 * @route /api/reviews/:reviewId
 * @method DELETE
 * @access public
 */
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.reviewId).populate(
    "guest",
    "user",
  );
  if (!review) return res.status(404).json({ message: "Review not found" });
  if (review.guest?.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Review" });

  await Review.findByIdAndDelete(review._id);
  await SentimentAnalyse.deleteOne({ review: review._id });

  res.status(200).json({ message: "Review has been deleted successfully" });
});

module.exports = {
  getHotelReviews,
  getMyReviews,
  createReview,
  updateReview,
  deleteReview,
};
