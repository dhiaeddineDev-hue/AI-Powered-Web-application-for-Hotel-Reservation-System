const mongoose = require("mongoose");
const Joi = require("joi");
const trendCats = ["increase", "decrease", "stable"];
const PricePredictionSchema = new mongoose.Schema(
  {
    predictionDate: {
      type: Date,
      required: true,
    },
    predictedPrice: {
      type: Number,
      required: true,
      min: 10,
    },
    percentageChange: {
      type: Number,
      required: true,
      min: -100.0,
      max: 100.0,
    },
    trend: {
      type: String,
      required: true,
      enum: trendCats,
    },
    reasons: {
      type: [String],
      required: true,
      validate: [(arr) => arr.length > 0, "At least one reason is required"],
    },
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },
  },
  { timestamps: true },
);
PricePredictionSchema.index(
  { roomType: 1, predictionDate: 1 },
  { unique: true },
);
const PricePrediction = mongoose.model(
  "PricePrediction",
  PricePredictionSchema,
);

module.exports = PricePrediction;
