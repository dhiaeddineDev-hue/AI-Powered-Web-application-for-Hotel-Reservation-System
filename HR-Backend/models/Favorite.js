const mongoose = require("mongoose");
const Joi = require("joi");
const FavoriteSchema = new mongoose.Schema(
  {
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
      required: true,
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },
  },
  { timestamps: true },
);
FavoriteSchema.index({ guest: 1, hotel: 1 }, { unique: true });
const Favorite = mongoose.model("Favorite", FavoriteSchema);

module.exports = Favorite;
