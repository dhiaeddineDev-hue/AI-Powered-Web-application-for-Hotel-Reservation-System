const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const {
  Guest,
  validationCreateGuest,
  validationUpdateGuest,
} = require("../models/Guest");
const {
  User,
  validationCreateUser,
  hashPassword,
  validationUpdateUser,
} = require("../models/User");
const { Hotel } = require("../models/Hotel");
const {
  safeParse,
  removeUploadedFile,
  fileToPublicPath,
  removeLocalImage,
} = require("../utils/parseMultipartBody");

/**
 * @desc Get all guests
 * @route /api/guests
 * @method GET
 * @access private
 */
const getAllGuests = asyncHandler(async (req, res) => {
  const guests = await Guest.find().populate("user", "-password");
  if (!guests || guests.length === 0)
    return res.status(404).json({ message: "Guests not found" });
  res.status(200).json({ guests });
});
/**
 * @desc Get one guest by userId
 * @route /api/guests/:userId
 * @method GET
 * @access private
 */
const getGuest = asyncHandler(async (req, res) => {
  const guestUser = await Guest.findOne({ user: req.params.userId }).populate(
    "user",
    "-password",
  );
  if (!guestUser)
    return res.status(404).json({ message: "Guest profile not found" });
  res.status(200).json({ guest: guestUser });
});

/**
 * @desc Update a guest (profile data + optional profile image)
 * @route /api/guests/:userId
 * @method PUT
 * @access private
 * @contentType multipart/form-data
 *   - userData:  JSON string of user fields
 *   - guestData: JSON string of guest fields
 *   - profileImage: optional image file
 */
const updateGuest = asyncHandler(async (req, res) => {
  let userData, guestData;
  try {
    userData = safeParse(req.body.userData, "userData") || {};
    guestData = safeParse(req.body.guestData, "guestData") || {};
  } catch (err) {
    removeUploadedFile(req.file);
    return res.status(400).json({ message: err.message });
  }

  const valUser = validationUpdateUser(userData);
  const valGuest = validationUpdateGuest(guestData);
  if (valUser.error) {
    removeUploadedFile(req.file);
    return res.status(400).json({
      field: valUser.error.details[0].path[0],
      message: valUser.error.details[0].message,
    });
  }
  if (valGuest.error) {
    removeUploadedFile(req.file);
    return res.status(400).json({
      field: valGuest.error.details[0].path[0],
      message: valGuest.error.details[0].message,
    });
  }

  const guestSet = {};
  for (const key of ["dateOfBirth", "country", "city"]) {
    if (guestData[key] !== undefined) guestSet[key] = guestData[key];
  }

  const updatedGuest = await Guest.findOneAndUpdate(
    { user: req.params.userId },
    { $set: guestSet },
    { new: true },
  );
  if (!updatedGuest) {
    removeUploadedFile(req.file);
    return res.status(404).json({ message: "Guest profile not found" });
  }
  if (userData.password) {
    userData.password = await hashPassword(userData.password);
  }
  const userSet = {};
  for (const key of [
    "firstName",
    "lastName",
    "email",
    "phoneNumber",
    "username",
    "password",
  ]) {
    if (userData[key] !== undefined) userSet[key] = userData[key];
  }
  if (req.file) userSet.profileImage = fileToPublicPath(req.file);
  const updatedUser = await User.findByIdAndUpdate(
    updatedGuest.user,
    { $set: userSet },
    { returnDocument: "after" },
  ).select("-password");

  res.status(200).json({
    message: "Guest has been updated successfully",
    guest: { ...updatedUser._doc, moreData: updatedGuest },
  });
});
/**
 * @desc Delete a guest
 * @route /api/guests/:userId
 * @method DELETE
 * @access private
 */
const deleteGuest = asyncHandler(async (req, res) => {
  const guest = await Guest.findById(req.params.userId).populate(
    "user",
    "-password",
  );
  if (!guest) return res.status(404).json({ message: "Guest not found" });
  const { _id, profileImage } = guest.user;
  removeLocalImage(profileImage);

  await Guest.findByIdAndDelete(guest._id);
  await User.findOneAndDelete({ _id });

  res.status(200).json({
    message: "Guest profile has been deleted successfully",
  });
});

module.exports = {
  getAllGuests,
  getGuest,
  updateGuest,
  deleteGuest,
};
