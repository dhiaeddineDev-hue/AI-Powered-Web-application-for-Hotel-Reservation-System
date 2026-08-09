const mongoose = require("mongoose");
const Joi = require("joi");

const HotelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    country: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 50,
    },
    description: {
      type: String,
      trim: true,
      default: "No discription has been provided for this Hotel.",
    },
    address: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    minPrice: {
      type: Number,
      default: null,
    },
    images: {
      type: [String],
      required: true,
      validate: [(arr) => arr.length > 0, "At least one image is required"],
    },
    facilities: [
      {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Facility",
      },
    ],
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
    },
  },
  { timestamps: true },
);
const Hotel = mongoose.model("Hotel", HotelSchema);

const validationCreateHotel = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(100).required(),
    country: Joi.string().trim().min(2).max(30).required(),
    city: Joi.string().trim().min(2).max(50).required(),
    description: Joi.string().trim(),
    address: Joi.string().trim().min(2).max(100).required(),
    minPrice: Joi.forbidden(),
    images: Joi.array().items(Joi.string()).min(1).required(),
    facilities: Joi.array().items(Joi.string()).min(1).required(),
    owner: Joi.string().required(),
  });
  return schema.validate(data);
};
const validationUpdateHotel = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(100),
    country: Joi.string().trim().min(2).max(30),
    city: Joi.string().trim().min(2).max(50),
    description: Joi.string().trim(),
    address: Joi.string().trim().min(2).max(100),
    images: Joi.array().items(Joi.string()).min(1),
    facilities: Joi.array().items(Joi.string()).min(1),
  });
  return schema.validate(data);
};
const validationSearchHotels = (data) => {
  const schema = Joi.object({
    text: Joi.string().required(),
    checkInDate: Joi.date().required(),
    checkOutDate: Joi.date().greater(Joi.ref("checkInDate")).required(),
    adults: Joi.number().min(1).max(30).required(),
    children: Joi.number().min(0).max(10).optional(),
    numberOfRooms: Joi.number().min(1).max(30).required(),
  });
  return schema.validate(data);
};
module.exports = {
  Hotel,
  validationCreateHotel,
  validationUpdateHotel,
  validationSearchHotels,
};
