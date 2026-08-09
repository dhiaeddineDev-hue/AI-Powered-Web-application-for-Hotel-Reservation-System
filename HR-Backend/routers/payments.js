const express = require("express");
const {
  getPaymentByReservation,
  createPayment,
  getMyPayments,
  confirmPayment,
  markPaidAtProperty,
  refundPayment,
} = require("../controllers/paymentController");
const {
  verifyToken,
  verifyTokenAndOwner,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/payments/reservations/:reservId
router
  .route("/reservations/:reservId")
  .get(verifyTokenAndOwner, getPaymentByReservation)
  .post(verifyToken, createPayment);
// api/payments/me
router.get("/me", verifyToken, getMyPayments);
// api/payments/:paymentId/confirm
router.patch("/:paymentId/confirm", verifyToken, confirmPayment);
// api/payments/:paymentId/markPaid
router.patch("/:paymentId/markPaid", verifyTokenAndOwner, markPaidAtProperty);
// api/payments/:paymentId/refund
router.patch("/:paymentId/refund", verifyTokenAndOwner, refundPayment);

module.exports = router;
