const asyncHandler = require("express-async-handler");
const axiosAPIs = require("../utils/axiosAPIs");
const SentimentAnalyse = require("../models/SentimentAnalyse");

const fetchSentimentFromModel = async (comment) => {
  const { data } = await axiosAPIs.post(
    "/model_predictions/sentiment_analysis",
    { comment },
  );
  if (!data || !data.positiveClass || !data.negativeClass || !data.neutralClass)
    throw new Error("No valid sentiment result returned from the model");
  return data;
};

const createSentimentForReview = async (reviewId, comment) => {
  const data = await fetchSentimentFromModel(comment);
  const sentiment = new SentimentAnalyse({
    positiveClass: data.positiveClass,
    negativeClass: data.negativeClass,
    neutralClass: data.neutralClass,
    review: reviewId,
  });
  return sentiment.save();
};

const refreshSentimentForReview = async (reviewId, comment) => {
  const data = await fetchSentimentFromModel(comment);
  return SentimentAnalyse.findOneAndUpdate(
    { review: reviewId },
    {
      positiveClass: data.positiveClass,
      negativeClass: data.negativeClass,
      neutralClass: data.neutralClass,
    },
    { new: true, upsert: true },
  );
};

const findSentimentByReview = async (reviewId) =>
  SentimentAnalyse.findOne({ review: reviewId }).lean();

/**
 * @desc Get all sentiment analysis
 * @route /api/sentimentAnalysis
 * @method GET
 * @access public
 */
const getAllSentimentAnalysis = asyncHandler(async (req, res) => {
  const sentimentAnalysis = await SentimentAnalyse.find().populate(
    "review",
    "comment -_id",
  );
  res.status(200).json({ sentimentAnalysis });
});

/**
 * @desc Get the sentiment analysis of a single review
 * @route /api/sentimentAnalysis/reviews/:reviewId
 * @method GET
 * @access public
 */
const getReviewSentiment = asyncHandler(async (req, res) => {
  const sentiment = await findSentimentByReview(req.params.reviewId);
  if (!sentiment)
    return res
      .status(404)
      .json({ message: "Sentiment for this review not found" });
  res.status(200).json({ sentiment });
});

module.exports = {
  getAllSentimentAnalysis,
  getReviewSentiment,
  createSentimentForReview,
  refreshSentimentForReview,
  findSentimentByReview,
};
