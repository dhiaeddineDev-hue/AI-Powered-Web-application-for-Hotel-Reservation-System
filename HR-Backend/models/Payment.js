const mongoose = require("mongoose");
const Joi = require("joi");

const paymentStatus = ["unpaid", "paid", "refunded"];
const paymentMethods = ["card", "pay_at_property"];

const PaymentSchema = new mongoose.Schema(
  {
    reservation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Reservation",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      required: true,
      enum: paymentStatus,
      default: "unpaid",
    },
    method: {
      type: String,
      required: true,
      enum: paymentMethods,
    },
    paymentDate: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

PaymentSchema.index({ reservation: 1 });

PaymentSchema.statics.refundForReservation = async function (reservationId) {
  const payment = await this.findOne({ reservation: reservationId });
  if (payment && payment.status === "paid") {
    payment.status = "refunded";
    await payment.save();
    return payment;
  }
  return null;
};
const Payment = mongoose.model("Payment", PaymentSchema);

const validationCreatePayment = (data) => {
  const schema = Joi.object({
    reservation: Joi.forbidden(),
    amount: Joi.forbidden(),
    status: Joi.forbidden(),
    method: Joi.string()
      .valid(...paymentMethods)
      .required(),
    paymentDate: Joi.forbidden(),
  });
  return schema.validate(data);
};

module.exports = {
  Payment,
  validationCreatePayment,
};
