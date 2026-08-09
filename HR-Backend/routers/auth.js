const express = require("express");
const {
  signUp,
  login,
  refreshController,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  enterAccessCode,
  checkPassword,
} = require("../controllers/authController");
const {
  verifyToken,
  verifyPreAuthToken,
  verifyTokenAndAuthorization,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/auth/signUp
router.post("/signUp", signUp);
// api/auth/login
router.post("/login", login);
// api/auth/accessCode
router.post("/accessCode", verifyPreAuthToken, enterAccessCode);
// api/auth/refresh
router.post("/refresh", refreshController);
// api/auth/me
router.get("/me", verifyToken, getMe);
// api/auth/forgotPassword
router.post("/forgotPassword", forgotPassword);
// api/auth/resetPassword/:resetToken
router.post("/resetPassword/:resetToken", resetPassword);
// api/auth/logout
router.post("/logout", verifyToken, logout);
// api/auth/checkPassword/:userId
router.post(
  "/checkPassword/:userId",
  verifyTokenAndAuthorization,
  checkPassword,
);
module.exports = router;
