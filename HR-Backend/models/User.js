const mongoose = require("mongoose");
const Joi = require("joi");
const joiPasswordComplexity = require("joi-password-complexity");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { buildAvatarUrl } = require("../utils/avatarHelper");

const userTypes = ["guest", "owner", "admin"];
const UserSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 5,
      maxlength: 100,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      minlength: 8,
      maxlength: 15,
    },
    profileImage: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      enum: userTypes,
      default: "guest",
    },
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 3,
      maxlength: 100,
    },
    password: {
      type: String,
      required: true,
      trim: true,
      minlength: 8,
    },
  },
  { timestamps: true },
);
UserSchema.index({ email: 1, username: 1 }, { unique: true });
UserSchema.index({ type: 1 });
UserSchema.pre("save", function () {
  if (!this.profileImage || this.profileImage.trim() === "") {
    this.profileImage = buildAvatarUrl(`${this.firstName} ${this.lastName}`);
  }
});
UserSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    { id: this._id, type: this.type },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN },
  );
};
UserSchema.methods.generateRefreshToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
  });
};
UserSchema.methods.generatePreAuthToken = function () {
  return jwt.sign(
    { id: this._id, type: "preauth" },
    process.env.JWT_PREAUTH_SECRET,
    { expiresIn: process.env.PREAUTH_TOKEN_EXPIRES_IN },
  );
};
const User = mongoose.model("User", UserSchema);

const validationCreateUser = (data) => {
  const schema = Joi.object({
    firstName: Joi.string().trim().min(3).max(50).required(),
    lastName: Joi.string().trim().min(3).max(50).required(),
    email: Joi.string().trim().min(5).max(100).email().required(),
    phoneNumber: Joi.string().trim().min(8).max(15).required(),
    profileImage: Joi.string(),
    type: Joi.forbidden(),
    username: Joi.string().trim().min(3).max(100).required(),
    password: joiPasswordComplexity().required(),
  });
  return schema.validate(data);
};
const validationUpdateUser = (data) => {
  const schema = Joi.object({
    firstName: Joi.string().trim().min(3).max(50),
    lastName: Joi.string().trim().min(3).max(50),
    email: Joi.string().trim().min(5).max(100).email(),
    phoneNumber: Joi.string().trim().min(8).max(15),
    profileImage: Joi.string(),
    username: Joi.string().trim().min(3).max(100),
    password: joiPasswordComplexity(),
  });
  return schema.validate(data);
};
const validationLoginUser = (data) => {
  const schema = Joi.object({
    username: Joi.string().trim().min(3).max(100).required(),
    password: joiPasswordComplexity().required(),
  });
  return schema.validate(data);
};
const validationEnterAccessCode = (data) => {
  const schema = Joi.object({
    accessCode: Joi.string().trim().required(),
  });
  return schema.validate(data);
};
const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};
const generateAccessCode = (prefix = "OWR") => {
  let code = crypto.randomBytes(6).toString("hex").toUpperCase();
  code = `${code.substring(0, 4)}-${code.substring(4, 8)}-${code.substring(8)}`;
  return `${prefix}-${code}`;
};
const validationEmail = (data) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
  });
  return schema.validate(data);
};
const validationChangePassword = (data) => {
  const schema = Joi.object({
    password: joiPasswordComplexity().required(),
  });
  return schema.validate(data);
};
const sentEmailContent = (link) => `
<div style="background:#eef1f5; padding:28px 16px; font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;border-collapse:collapse;">
        <tr><td style="background:#0f2942;padding:26px 40px;text-align:center;">
          <span style="color:#ffffff;font-size:21px;font-weight:700;letter-spacing:0.4px;">Hotelify</span>
        </td></tr>
        <tr><td style="padding:38px 40px 8px 40px;">
          <h1 style="margin:0 0 14px 0;font-size:21px;color:#0f2942;font-weight:700;">Reset your password</h1>
          <p style="margin:0 0 26px 0;font-size:15px;line-height:1.65;color:#4a5568;">
            We received a request to reset the password for your account. Click the button below to choose a new one. This link is valid for <strong style="color:#0f2942;">15 minutes</strong>.
          </p>
          <table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:6px auto 26px auto;border-collapse:collapse;">
            <tr><td align="center" bgcolor="#2563eb" style="border-radius:8px;">
              <a href="${link}" target="_blank" style="display:inline-block;padding:14px 42px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px;">Reset password</a>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:0 40px 34px 40px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f9fc;border-radius:8px;border-left:4px solid #cbd5e0;border-collapse:collapse;">
            <tr><td style="padding:14px 18px;font-size:13px;line-height:1.6;color:#718096;">
              If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="background:#f0f2f5;padding:22px 40px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#a0aec0;line-height:1.6;">
            This is an automated message, please do not reply.<br>
            © 2026 Hotelify <span style="color: #2563eb;">Chorfi Dhia Eddine</span>. All rights reserved.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</div>`;

module.exports = {
  User,
  validationCreateUser,
  validationUpdateUser,
  validationLoginUser,
  validationEnterAccessCode,
  hashPassword,
  generateAccessCode,
  validationEmail,
  validationChangePassword,
  sentEmailContent,
};
