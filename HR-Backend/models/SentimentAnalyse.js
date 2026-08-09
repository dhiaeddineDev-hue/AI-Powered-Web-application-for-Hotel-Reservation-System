const mongoose = require("mongoose");
const Joi = require("joi");
const scorehOptions = {
  type: Number,
  required: true,
  min: 0,
  max: 1,
};
const sentimentCats = ["positive","negative","neutral"]
const SentimentAnalyseSchema = new mongoose.Schema(
  {
    positiveClass: {
      label: {
        type: String,
        required: true,
        enum: [sentimentCats[0]],
      },
      score: scorehOptions,
    },
    negativeClass: {
      label: {
        type: String,
        required: true,
        enum: [sentimentCats[1]],
      },
      score: scorehOptions,
    },
    neutralClass: {
      label: {
        type: String,
        required: true,
        enum: [sentimentCats[2]],
      },
      score: scorehOptions,
    },
    review: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Review",
      required: true,
    },
  },
  { timestamps: true },
);
const SentimentAnalyse = mongoose.model(
  "SentimentAnalyse",
  SentimentAnalyseSchema,
);

module.exports = SentimentAnalyse;
