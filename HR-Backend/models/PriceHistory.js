const mongoose = require("mongoose");
const Joi = require("joi");

const priceSources = ["model", "manual"];

const PriceHistorySchema = new mongoose.Schema(
  {
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    source: {
      type: String,
      required: true,
      enum: priceSources,
      default: "manual",
    },
  },
  { timestamps: true },
);

PriceHistorySchema.index({ roomType: 1, date: 1 });

const PriceHistory = mongoose.model("PriceHistory", PriceHistorySchema);

const validationCreatePriceHistory = (data) => {
  const schema = Joi.object({
    roomType: Joi.forbidden(),
    date: Joi.date().required(),
    price: Joi.number().min(0).required(),
    source: Joi.string()
      .valid(...priceSources)
      .default("manual"),
  });
  return schema.validate(data);
};

module.exports = {
  PriceHistory,
  validationCreatePriceHistory,
};
