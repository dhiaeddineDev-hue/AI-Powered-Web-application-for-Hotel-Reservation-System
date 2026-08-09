const mongoose = require("mongoose");
const Joi = require("joi");
const OwnerSchema = new mongoose.Schema(
  {
    country: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30,
    },
    accessCode: {
      type: String,
      required: true,
      trim: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true },
);
OwnerSchema.index({ user: 1 });

const Owner = mongoose.model("Owner", OwnerSchema);

const validationCreateOwner = (data) => {
  const schema = Joi.object({
    country: Joi.string().trim().min(2).max(30).required(),
    accessCode: Joi.forbidden(),
    user: Joi.forbidden(),
  });
  return schema.validate(data);
};
const validationUpdateOwner = (data) => {
  const schema = Joi.object({
    country: Joi.string().trim().min(2).max(30),
  });
  return schema.validate(data);
};

module.exports = {
  Owner,
  validationCreateOwner,
  validationUpdateOwner,
};
