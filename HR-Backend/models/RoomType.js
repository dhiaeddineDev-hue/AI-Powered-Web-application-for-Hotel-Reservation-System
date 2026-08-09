const mongoose = require("mongoose");
const Joi = require("joi");

const bedTypes = [
  "single bed",
  "twin bed",
  "double bed",
  "queen bed",
  "full bed",
  "king bed",
  "california bed",
  "link bed",
  "platform bed",
  "panel bed",
  "sofa bed"
];

const roomTypeCats = [
  "presidential",
  "royal",
  "executive",
  "junior",
  "deluxe",
  "superior",
  "standard",
  "economy",
];

const RoomTypeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    category: {
      type: String,
      required: true,
      enum: roomTypeCats,
    },
    beds: [
      {
        bedType: {
          type: String,
          required: true,
          enum: bedTypes,
        },
        count: {
          type: Number,
          required: true,
          min: 1,
          max: 5,
        },
      },
    ],
    maxGuests: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    totalInventory: {
      type: Number,
      required: true,
      min: 3,
    },
    basePrice: {
      type: Number,
      required: true,
      min: 10,
    },
    facilities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Facility",
        required: true,
      },
    ],
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },
  },
  { timestamps: true },
);

RoomTypeSchema.index({ hotel: 1, name: 1 }, { unique: true });

const RoomType = mongoose.model("RoomType", RoomTypeSchema);

const validationCreateRoomType = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(50).required(),
    category: Joi.string()
      .valid(...roomTypeCats)
      .required(),
    beds: Joi.array()
      .items(
        Joi.object({
          bedType: Joi.string()
            .valid(...bedTypes)
            .required(),
          count: Joi.number().integer().min(1).max(5).required(),
        }),
      )
      .min(1)
      .required(),
    maxGuests: Joi.number().integer().min(1).max(10).required(),
    totalInventory: Joi.number().integer().min(3).required(),
    basePrice: Joi.number().min(10).required(),
    facilities: Joi.array().items(Joi.string()).min(1).required(),
    hotel: Joi.forbidden(),
  });
  return schema.validate(data);
};

const validationUpdateRoomType = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(50),
    category: Joi.string().valid(...roomTypeCats),
    beds: Joi.array()
      .items(
        Joi.object({
          bedType: Joi.string()
            .valid(...bedTypes)
            .required(),
          count: Joi.number().integer().min(1).max(5).required(),
        }),
      )
      .min(1),
    maxGuests: Joi.number().integer().min(1).max(10),
    totalInventory: Joi.number().integer().min(3),
    basePrice: Joi.number().min(10),
    facilities: Joi.array().items(Joi.string()).min(1),
  });
  return schema.validate(data);
};

module.exports = {
  RoomType,
  validationCreateRoomType,
  validationUpdateRoomType,
};
