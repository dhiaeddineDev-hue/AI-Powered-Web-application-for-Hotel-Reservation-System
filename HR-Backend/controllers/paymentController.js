const asyncHandler = require("express-async-handler");
const { Payment, validationCreatePayment } = require("../models/Payment");
const { Reservation } = require("../models/Reservation");
const { Guest } = require("../models/Guest");

/**
 * @desc Get the payment of a reservation
 * @route /api/payments/reservations/:reservId
 * @method GET
 * @access private
 */
const getPaymentByReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.reservId)
    .populate("guest")
    .populate({
      path: "hotel",
      populate: {
        path: "owner",
        select: "user -_id",
      },
    });
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });

  const guestUserId = reservation.guest.user;
  const ownerUserId = reservation.hotel.owner.user;
  const isGuestOwner =
    reservation.guest && guestUserId.toString() === req.user.id;
  const isHotelOwner =
    reservation.hotel && ownerUserId.toString() === req.user.id;
  if (!isGuestOwner && !isHotelOwner)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Payment" });

  const payment = await Payment.findOne({ reservation: reservation._id });
  if (!payment) return res.status(404).json({ message: "Payment not found" });

  res.status(200).json({ payment });
});

/**
 * @desc Get payments of the logged-in guest
 * @route /api/payments/me
 * @method GET
 * @access private
 */
const getMyPayments = asyncHandler(async (req, res) => {
  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const reservations = await Reservation.find({ guest: guest._id }).select(
    "_id",
  );
  const reservationIds = reservations.map((r) => r._id);

  const payments = await Payment.find({
    reservation: { $in: reservationIds },
  }).sort({ createdAt: -1 });

  res.status(200).json({ payments });
});
/**
 * @desc Create a payment for a reservation
 * @route /api/payments/reservations/:reservId
 * @method POST
 * @access private
 */
const createPayment = asyncHandler(async (req, res) => {
  const { error } = validationCreatePayment(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const reservation = await Reservation.findById(req.params.reservId).populate(
    "guest",
  );
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });

  if (reservation.guest.user.toString() !== guest.user.toString())
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Payment" });

  const existing = await Payment.findOne({ reservation: reservation._id });
  if (existing)
    return res
      .status(409)
      .json({ message: "Payment already exists for this reservation" });

  const payment = new Payment({
    reservation: reservation._id,
    amount: reservation.totalPrice,
    method: req.body.method,
  });

  if (req.body.method === "pay_at_property") {
    reservation.status = "confirmed";
    await reservation.save();
  }
  const result = await payment.save();
  res.status(201).json({ payment: result });
});

/**
 * @desc Confirm a card payment and confirm its reservation
 * @route /api/payments/:paymentId/confirm
 * @method PATCH
 * @access private
 */
const confirmPayment = asyncHandler(async (req, res) => {
  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const payment = await Payment.findById(req.params.paymentId).populate(
    "reservation",
  );
  if (!payment) return res.status(404).json({ message: "Payment not found" });

  if (
    !payment.reservation ||
    payment.reservation.guest.toString() !== guest._id.toString()
  )
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Payment" });

  if (payment.reservation.status === "cancelled")
    return res.status(400).json({ message: "Reservation has been cancelled" });

  if (payment.status !== "unpaid")
    return res
      .status(400)
      .json({ message: "Payment is not in an unpaid state" });
  if (payment.method === "card") {
    payment.status = "paid";
    payment.paymentDate = Date.now();
  }
  const updatePayment = await payment.save();

  payment.reservation.status = "confirmed";
  await payment.reservation.save();

  res.status(200).json({
    message: "Payment confirmed successfully",
    payment: updatePayment,
  });
});

/**
 * @desc Mark a pay-at-property payment as paid
 * @route /api/payments/:paymentId/markPaid
 * @method PATCH
 * @access private
 */
const markPaidAtProperty = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.paymentId).populate({
    path: "reservation",
    populate: {
      path: "hotel",
      populate: {
        path: "owner",
        select: "user -_id",
      },
    },
  });
  if (!payment) return res.status(404).json({ message: "Payment not found" });
  const { owner } = payment.reservation.hotel;
  if (!payment.reservation || owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Payment" });

  if (payment.method !== "pay_at_property")
    return res
      .status(400)
      .json({ message: "Only pay-at-property payments can be marked here" });

  if (payment.status !== "unpaid")
    return res
      .status(400)
      .json({ message: "Payment is not in an unpaid state" });

  payment.status = "paid";
  payment.paymentDate = Date.now();
  await payment.save();

  res.status(200).json({ message: "Payment marked as paid", payment });
});

/**
 * @desc Refund a paid payment
 * @route /api/payments/:paymentId/refund
 * @method PATCH
 * @access private
 */
const refundPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.paymentId).populate({
    path: "reservation",
    populate: {
      path: "hotel",
      populate: {
        path: "owner",
        select: "user -_id",
      },
    },
  });
  if (!payment) return res.status(404).json({ message: "Payment not found" });
  const { owner } = payment.reservation.hotel;
  if (!payment.reservation || owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Payment" });

  if (payment.status !== "paid")
    return res
      .status(400)
      .json({ message: "Only paid payments can be refunded" });

  payment.status = "refunded";
  const result = await payment.save();

  res
    .status(200)
    .json({ message: "Payment refunded successfully", payment: result });
});

module.exports = {
  getPaymentByReservation,
  getMyPayments,
  createPayment,
  confirmPayment,
  markPaidAtProperty,
  refundPayment,
};
