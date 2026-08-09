const mongoose = require("mongoose");
const Joi = require("joi");

const seasonCats = ["peak", "shoulder_high", "shoulder", "low"];
const isFlag = [0, 1];

const TimeFactorSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },
    season: {
      type: String,
      required: true,
      enum: seasonCats,
      default: "low",
    },
    holidayFlag: {
      type: Number,
      required: true,
      enum: isFlag,
      default: 0,
    },
    eventFlag: {
      type: Number,
      required: true,
      enum: isFlag,
      default: 0,
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },
  },
  { timestamps: true },
);

TimeFactorSchema.index({ hotel: 1, date: 1 }, { unique: true });

const TimeFactor = mongoose.model("TimeFactor", TimeFactorSchema);

const validationCreateTimeFactor = (data) => {
  const schema = Joi.object({
    date: Joi.date().required(),
    season: Joi.string()
      .valid(...seasonCats)
      .required(),
    holidayFlag: Joi.number()
      .valid(...isFlag)
      .required(),
    eventFlag: Joi.number()
      .valid(...isFlag)
      .required(),
    hotel: Joi.forbidden(),
  });
  return schema.validate(data);
};

const validationUpdateTimeFactor = (data) => {
  const schema = Joi.object({
    season: Joi.string().valid(...seasonCats),
    holidayFlag: Joi.number().valid(...isFlag),
    eventFlag: Joi.number().valid(...isFlag),
  });
  return schema.validate(data);
};

module.exports = {
  TimeFactor,
  validationCreateTimeFactor,
  validationUpdateTimeFactor,
};
