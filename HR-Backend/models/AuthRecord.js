const mongoose = require("mongoose");
const Joi = require("joi");
const authRecordStatuses = ["signUp", "login", "logout"];
const AuthRecordSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: authRecordStatuses,
      default: null,
    },
  },
  { timestamps: true },
);
AuthRecordSchema.index({ user: 1 });
const AuthRecord = mongoose.model("AuthRecord", AuthRecordSchema);

module.exports = AuthRecord;
