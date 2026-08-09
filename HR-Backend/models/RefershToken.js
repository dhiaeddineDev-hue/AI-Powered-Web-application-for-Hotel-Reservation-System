const Joi = require("joi");
const mongoose = require("mongoose");
const crypto = require("crypto");
const RefreshTokenSchema = new mongoose.Schema(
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
      expires: process.env.REFRESH_TOKEN_EXPIRES_IN,
    },
  },
  { timestamps: true },
);
RefreshTokenSchema.index({ user: 1, expiresAt: 1 }, { expireAfterSeconds: 0 });
const RefreshToken = mongoose.model("RefreshToken", RefreshTokenSchema);

const validationCreateRefreshToken = (data) => {
  const schema = Joi.object({
    user: Joi.forbidden(),
    token: Joi.string().required(),
    expiresAt: Joi.forbidden(),
  });
  return schema.validate(data);
};
const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");
module.exports = { RefreshToken, validationCreateRefreshToken, hashToken };
