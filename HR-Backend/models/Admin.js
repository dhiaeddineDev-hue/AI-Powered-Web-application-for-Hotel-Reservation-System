const mongoose = require("mongoose");
const Joi = require("joi");
const AdminSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      trim: true,
      default: "super_admin",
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
AdminSchema.index({ user: 1 });
const Admin = mongoose.model("Admin", AdminSchema);

const validationCreateAdmin = (data) => {
  const schema = Joi.object({
    role: Joi.string().trim(),
    accessCode: Joi.string().trim().optional(),
    user: Joi.forbidden(),
  });
  return schema.validate(data);
};
const validationUpdateAdmin = (data) => {
  const schema = Joi.object({
    role: Joi.string().trim(),
  });
  return schema.validate(data);
};

module.exports = {
  Admin,
  validationCreateAdmin,
  validationUpdateAdmin,
};
