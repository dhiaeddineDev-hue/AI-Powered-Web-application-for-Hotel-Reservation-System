const asyncHandler = require("express-async-handler");
const bcrypt = require("bcryptjs");
const {
  User,
  validationCreateUser,
  validationLoginUser,
  hashPassword,
  validationChangePassword,
  validationEmail,
  sentEmailContent,
  validationEnterAccessCode,
} = require("../models/User");
const { validationCreateGuest, Guest } = require("../models/Guest");
const { Admin } = require("../models/Admin");
const { Owner } = require("../models/Owner");
const { RefreshToken, hashToken } = require("../models/RefershToken");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const nodeMailer = require("nodemailer");
const { ResetToken } = require("../models/ResetToken");
const AuthRecord = require("../models/AuthRecord");

const ACCESS_TTL_MS = 30 * 60 * 1000;
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const RESET_TTL_MS = ACCESS_TTL_MS;
const PREAUTH_TTL_MS = 5 * 60 * 1000;

const transporter = nodeMailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.USER_EMAIL,
    pass: process.env.USER_PASS,
  },
});
const issueSession = async (res, user) => {
  const accessToken = user.generateAccessToken();
  const refreshToken = user.generateRefreshToken();

  await new RefreshToken({
    user: user._id,
    token: hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
  }).save();

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: ACCESS_TTL_MS,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: REFRESH_TTL_MS,
    path: "/api/auth/refresh",
  });
};
/**
 * @desc Create a new account of guest
 * @route /api/signUp
 * @method POST
 * @access public
 */
const signUp = asyncHandler(async (req, res) => {
  const { userData, guestData } = req.body;
  const valUser = validationCreateUser(userData);
  const valGuest = validationCreateGuest(guestData);

  if (valUser.error)
    return res.status(400).json({
      field: valUser.error.details[0].path[0],
      message: valUser.error.details[0].message,
    });

  if (valGuest.error)
    return res.status(400).json({
      field: valGuest.error.details[0].path[0],
      message: valGuest.error.details[0].message,
    });

  let user = await User.findOne({
    $or: [{ email: userData.email }, { username: userData.username }],
  });
  if (user)
    return res.status(409).json({
      message: "This account is already exists.Try creating a new one",
    });
  const hashedPassword = await hashPassword(userData.password);
  user = new User({
    firstName: userData.firstName,
    lastName: userData.lastName,
    email: userData.email,
    phoneNumber: userData.phoneNumber,
    username: userData.username,
    password: hashedPassword,
  });
  const newGuest = new Guest({
    dateOfBirth: guestData.dateOfBirth,
    country: guestData.country,
    city: guestData.city,
    user: user._id,
  });
  const userResult = await user.save();
  const guestResult = await newGuest.save();
  await issueSession(res, user);
  new AuthRecord({ user: userResult._id, status: "signUp" }).save();
  const { password, ...others } = userResult._doc;
  res.status(201).json({ data: { ...others, moreData: guestResult } });
});
/**
 * @desc Log In user to app
 * @route /api/auth/login
 * @method POST
 * @access private
 */
const login = asyncHandler(async (req, res) => {
  const { error } = validationLoginUser(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  const user = await User.findOne({ username: req.body.username });
  if (!user)
    return res.status(401).json({ message: "Invalid username or password" });
  const isPasswordMatch = await bcrypt.compare(
    req.body.password,
    user.password,
  );
  if (!isPasswordMatch)
    return res.status(401).json({ message: "Invalid username or password" });
  if (user.type === "admin" || user.type === "owner") {
    const preAuthToken = user.generatePreAuthToken();
    res.cookie("preAuthToken", preAuthToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: PREAUTH_TTL_MS,
      path: "/api/auth/accessCode",
    });
    return res.status(200).json({ type: user.type });
  }
  const userData = await Guest.findOne({ user: user._id }).populate(
    "user",
    "-password",
  );
  await issueSession(res, user);
  new AuthRecord({ user: userData.user._id, status: "login" }).save();
  res.status(200).json({ data: userData });
});
/**
 * @desc Verify access code for admin/owner
 * @route /api/auth/accessCode
 * @method POST
 * @access private
 */
const enterAccessCode = asyncHandler(async (req, res) => {
  const { error } = validationEnterAccessCode(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const user = await User.findById(req.user.id);
  if (!user || (user.type !== "admin" && user.type !== "owner"))
    return res.status(401).json({ message: "Invalid preAuth token" });

  const profile =
    user.type === "admin"
      ? await Admin.findOne({ user: user._id }).populate("user", "-password")
      : await Owner.findOne({ user: user._id }).populate("user", "-password");
  if (!profile)
    return res.status(404).json({ message: "Account profile not found" });

  const stored = Buffer.from(profile.accessCode);
  const provided = Buffer.from(req.body.accessCode);
  const isMatch =
    stored.length === provided.length &&
    crypto.timingSafeEqual(stored, provided);
  if (!isMatch) return res.status(401).json({ message: "Invalid access code" });

  res.clearCookie("preAuthToken", { path: "/api/auth/accessCode" });
  await issueSession(res, user);
  new AuthRecord({ user: profile.user._id, status: "login" }).save();
  res.status(200).json({ data: profile });
});
/**
 * @desc Refresh user access token
 * @route /api/auth/refresh
 * @method POST
 * @access private
 */
const refreshController = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken)
    return res.status(401).json({ message: "No token provided" });
  const incomingHash = hashToken(refreshToken);
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch (error) {
    console.log("Token verification failed:", error);
    if (error.name === "TokenExpiredError") {
      await RefreshToken.deleteOne({ token: incomingHash });
      return res.status(401).json({ message: "Token expired" });
    }
    return res.status(401).json({ message: "Invalid token" });
  }
  const storedToken = await RefreshToken.findOneAndDelete({
    token: incomingHash,
    expiresAt: { $gt: new Date() },
  });
  if (!storedToken) {
    await RefreshToken.deleteMany({ user: decoded.id });
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  const user = await User.findById(decoded.id);
  if (!user) return res.status(401).json({ message: "User not found" });
  await issueSession(res, user);
  res.status(200).json({ message: "Token has been refreshed successfully" });
});
/**
 * @desc   Get current logged-in user's profile
 * @route  /api/auth/me
 * @method GET
 * @access private
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (!user) return res.status(401).json({ message: "User no longer exists" });
  const userData =
    user.type === "admin"
      ? await Admin.findOne({ user: req.user.id }).populate("user", "-password")
      : user.type === "owner"
        ? await Owner.findOne({ user: req.user.id }).populate(
            "user",
            "-password",
          )
        : await Guest.findOne({ user: req.user.id }).populate(
            "user",
            "-password",
          );

  if (!userData)
    return res.status(404).json({ message: "Your profile not found" });
  res.status(200).json({ data: userData });
});
/**
 * @desc   Request a password reset link
 * @route  /api/auth/forgotPassword
 * @method POST
 * @access public
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { error } = validationEmail(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const user = await User.findOne({ email: req.body.email });
  if (!user)
    return res
      .status(400)
      .json({ message: "There is no account with this email" });
  const resetToken = crypto.randomBytes(32).toString("hex");

  await ResetToken.deleteMany({ user: user._id });
  await new ResetToken({
    user: user._id,
    token: hashToken(resetToken),
    expiresAt: new Date(Date.now() + RESET_TTL_MS),
  }).save();

  const resetLink = `${process.env.FRONTEND_URL}/resetPassword/${resetToken}`;

  await transporter.sendMail({
    from: process.env.USER_EMAIL,
    to: user.email,
    subject: "Reset Password",
    html: sentEmailContent(resetLink),
  });
  return res.status(200).json({
    message: "If an account with that email exists, a reset link has been sent",
  });
});

/**
 * @desc   Set a new password using the reset token
 * @route  /api/auth/resetPassword/:resetToken
 * @method POST
 * @access public
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { error } = validationChangePassword(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const resetEntry = await ResetToken.findOne({
    token: hashToken(req.params.resetToken),
    expiresAt: { $gt: new Date() },
  });
  if (!resetEntry)
    return res.status(400).json({ message: "Invalid or expired reset token" });
  const user = await User.findById(resetEntry.user);
  if (!user)
    return res.status(400).json({ message: "Invalid or expired reset token" });
  user.password = await hashPassword(req.body.password);
  await user.save();

  await ResetToken.deleteMany({ user: user._id });
  await RefreshToken.deleteMany({ user: user._id });
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken", { path: "/api/auth/refresh" });

  return res
    .status(200)
    .json({ message: "Password has been reset successfully" });
});
/**
 * @desc Log Out user from app
 * @route /api/auth/logout
 * @method POST
 * @access public
 */
const logout = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken)
    await RefreshToken.deleteOne({ token: hashToken(refreshToken) });
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken", { path: "/api/auth/refresh" });
  new AuthRecord({ user: req.user.id, status: "logout" }).save();
  res.status(200).json({ message: "Logged out successfully" });
});
/**
 * @desc Check password of admin/owner user for show accessCode
 * @route /api/auth/checkPassword/:userId
 * @method POST
 * @access private
 */
const checkPassword = asyncHandler(async (req, res) => {
  console.log("req.params.userId->", req.params.userId);
  console.log("req.user.id->", req.user.id);

  if (!req.body.password)
    return res
      .status(400)
      .json({ message: "Password is required", canShowAC: false });

  const user = await User.findById(req.user.id).select("+password");
  if (!user) return res.status(404).json({ message: "User not found" });

  const isPasswordMatch = await bcrypt.compare(
    req.body.password,
    user.password,
  );
  if (!isPasswordMatch) {
    return res
      .status(401)
      .json({ message: "Invalid password", canShowAC: false });
  }

  return res.status(200).json({ message: "Valid password", canShowAC: true });
});
module.exports = {
  signUp,
  login,
  enterAccessCode,
  refreshController,
  getMe,
  forgotPassword,
  resetPassword,
  logout,
  checkPassword,
};
