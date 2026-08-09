const mongoose = require("mongoose");
const Joi = require("joi");

const optionsCatRatings = { type: Number, required: true, min: 0, max: 10 };
const ReviewSchema = new mongoose.Schema(
  {
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 1000,
    },
    starRating: {
      type: Number,
      required: true,
      min: 0,
      max: 5,
    },
    staffRating: optionsCatRatings,
    facilitiesRating: optionsCatRatings,
    cleanlinessRating: optionsCatRatings,
    locationRating: optionsCatRatings,
    comfortRating: optionsCatRatings,
    valueForManyRating: optionsCatRatings,
    categoriesRating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
      required: true,
    },
    reservation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reservation",
      required: true,
    },
  },
  { timestamps: true },
);
ReviewSchema.index({ hotel: 1, guest: 1, reservation: 1 }, { unique: true });
ReviewSchema.pre("save", function () {
  const cats = [
    this.staffRating,
    this.facilitiesRating,
    this.cleanlinessRating,
    this.locationRating,
    this.comfortRating,
    this.valueForManyRating,
  ];
  this.categoriesRating = Number(
    (cats.reduce((acc, val) => acc + (val || 0), 0) / cats.length).toFixed(2),
  );
});

const Review = mongoose.model("Review", ReviewSchema);

const validationCreateReview = (data) => {
  const JoiOptionsCatRating = Joi.number().min(0).max(10).required();
  const schema = Joi.object({
    comment: Joi.string().trim().min(3).max(1000).required(),
    starRating: Joi.number().min(0).max(5).required(),
    staffRating: JoiOptionsCatRating,
    facilitiesRating: JoiOptionsCatRating,
    cleanlinessRating: JoiOptionsCatRating,
    locationRating: JoiOptionsCatRating,
    comfortRating: JoiOptionsCatRating,
    valueForManyRating: JoiOptionsCatRating,
    hotel: Joi.forbidden(),
    guest: Joi.string().forbidden(),
    reservation: Joi.forbidden(),
  });
  return schema.validate(data);
};

const validationUpdateReview = (data) => {
  const JoiOptionsCatRating = Joi.number().min(0).max(10);
  const schema = Joi.object({
    comment: Joi.string().trim().min(3).max(1000),
    starRating: Joi.number().min(0).max(5),
    staffRating: JoiOptionsCatRating,
    facilitiesRating: JoiOptionsCatRating,
    cleanlinessRating: JoiOptionsCatRating,
    locationRating: JoiOptionsCatRating,
    comfortRating: JoiOptionsCatRating,
    valueForManyRating: JoiOptionsCatRating,
  });
  return schema.validate(data);
};

module.exports = {
  Review,
  validationCreateReview,
  validationUpdateReview,
};
