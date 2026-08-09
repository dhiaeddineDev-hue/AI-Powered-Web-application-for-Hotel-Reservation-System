const mongoose = require("mongoose");
const Joi = require("joi");
const GuestSchema = new mongoose.Schema(
  {
    dateOfBirth: {
      type: Date,
      required: true,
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
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);
GuestSchema.index({ user: 1 });
const Guest = mongoose.model("Guest", GuestSchema);

const validationCreateGuest = (data) => {
  const schema = Joi.object({
    dateOfBirth: Joi.date().required(),
    country: Joi.string().trim().min(2).max(30).required(),
    city: Joi.string().trim().min(2).max(50).required(),
    user: Joi.forbidden(),
  });
  return schema.validate(data);
};
const validationUpdateGuest = (data) => {
  const schema = Joi.object({
    dateOfBirth: Joi.date(),
    country: Joi.string().trim().min(2).max(30),
    city: Joi.string().trim().min(2).max(50),
  });
  return schema.validate(data);
};

module.exports = {
  Guest,
  validationCreateGuest,
  validationUpdateGuest,
};
