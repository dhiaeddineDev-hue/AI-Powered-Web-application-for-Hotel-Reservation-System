const mongoose = require("mongoose");
const Joi = require("joi");
const facilityTypes = ["hotel", "roomType"];
const FacilitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 3,
      maxlength: 50,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    type: {
      type: String,
      required: true,
      enum: facilityTypes,
    },
  },
  { timestamps: true },
);
const Facility = mongoose.model("Facility", FacilitySchema);

const validationCreateFacility = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(50).required(),
    slug: Joi.forbidden(),
    type: Joi.string()
      .valid(...facilityTypes)
      .required(),
  });
  return schema.validate(data);
};
const validationUpdateFacility = (data) => {
  const schema = Joi.object({
    name: Joi.string().trim().min(3).max(50),
    slug: Joi.forbidden(),
    type: Joi.string().valid(...facilityTypes),
  });
  return schema.validate(data);
};

module.exports = {
  Facility,
  validationCreateFacility,
  validationUpdateFacility,
};
