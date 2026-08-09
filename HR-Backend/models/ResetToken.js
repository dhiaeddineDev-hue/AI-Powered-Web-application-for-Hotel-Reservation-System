const Joi = require("joi");
const mongoose = require("mongoose");
const crypto = require("crypto");
const ResetTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      expires: process.env.RESET_TOKEN_EXPIRES_IN,
    },
  },
  { timestamps: true },
);
ResetTokenSchema.index({ user: 1, expiresAt: 1 }, { expireAfterSeconds: 0 });
const ResetToken = mongoose.model("ResetToken", ResetTokenSchema);

const validationCreateResetToken = (data) => {
  const schema = Joi.object({
    user: Joi.forbidden(),
    token: Joi.string().required(),
    expiresAt: Joi.forbidden(),
  });
  return schema.validate(data);
};
module.exports = { ResetToken, validationCreateResetToken };
