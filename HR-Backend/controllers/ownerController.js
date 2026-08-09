const asyncHandler = require("express-async-handler");
const crypto = require("crypto");
const {
  Owner,
  validationCreateOwner,
  validationUpdateOwner,
} = require("../models/Owner");
const {
  User,
  validationCreateUser,
  hashPassword,
  validationUpdateUser,
  generateAccessCode,
} = require("../models/User");
const {
  safeParse,
  removeUploadedFile,
  fileToPublicPath,
  removeLocalImage,
} = require("../utils/parseMultipartBody");
/**
 * @desc Get all hotel owners
 * @route /api/owners
 * @method GET
 * @access public
 */
const getAllOwners = asyncHandler(async (req, res) => {
  const owners = await Owner.find()
    .populate("user", "-password")
    .select("-accessCode");
  if (!owners || owners.length === 0)
    return res.status(404).json({ message: "owners not found" });
  res.status(200).json({ owners });
});
/**
 * @desc Get one owner by userId
 * @route /api/owners/:userId
 * @method GET
 * @access public
 */
const getOwner = asyncHandler(async (req, res) => {
  const ownerUser = await Owner.findOne({ user: req.params.userId }).populate(
    "user",
    "-password",
  );
  if (!ownerUser)
    return res.status(404).json({ message: "Owner profile not found" });
  res.status(200).json({ owner: ownerUser });
});
/**
 * @desc Create an owner
 * @route /api/owners
 * @method POST
 * @access public
 */
const createOwner = asyncHandler(async (req, res) => {
  const { userData, ownerData } = req.body;
  const valUser = validationCreateUser(userData);
  const valOwner = validationCreateOwner(ownerData);

  if (valUser.error)
    return res.status(400).json({
      field: valUser.error.details[0].path[0],
      message: valUser.error.details[0].message,
    });

  if (valOwner.error)
    return res.status(400).json({
      field: valOwner.error.details[0].path[0],
      message: valOwner.error.details[0].message,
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
    type: "owner",
    username: userData.username,
    password: hashedPassword,
  });
  const genAccessCode = generateAccessCode("OWN");
  const newOwner = new Owner({
    country: ownerData.country,
    accessCode: genAccessCode,
    user: user._id,
  });
  const userResult = await user.save();
  const ownerResult = await newOwner.save();
  const { password, ...others } = userResult._doc;
  const { accessCode, ...ownerOther } = ownerResult._doc;

  res.status(201).json({
    message: "New Owner has been created successfully",
    owner: { ...others, moreData: ownerOther },
  });
});
/**
 * @desc Update a geust (profile data + optional profile image)
 * @route /api/owners/:userId
 * @method PUT
 * @access private
 * @contentType multipart/form-data
 *   - userData:  JSON string of user fields
 *   - ownerData: JSON string of owner fields
 *   - profileImage: optional image file
 */
const updateOwner = asyncHandler(async (req, res) => {
  let userData, ownerData;
  try {
    userData = safeParse(req.body.userData, "userData") || {};
    ownerData = safeParse(req.body.ownerData, "ownerData") || {};
  } catch (err) {
    removeUploadedFile(req.file);
    return res.status(400).json({ message: err.message });
  }

  const valUser = validationUpdateUser(userData);
  const valOwner = validationUpdateOwner(ownerData);
  if (valUser.error) {
    removeUploadedFile(req.file);
    return res.status(400).json({
      field: valUser.error.details[0].path[0],
      message: valUser.error.details[0].message,
    });
  }
  if (valOwner.error) {
    removeUploadedFile(req.file);
    return res.status(400).json({
      field: valOwner.error.details[0].path[0],
      message: valOwner.error.details[0].message,
    });
  }
  const ownerSet = {};
  if (ownerData["country"] !== undefined) {
    ownerSet["country"] = ownerData["country"];
  }
  const updatedOwner = await Owner.findOneAndUpdate(
    { user: req.params.userId },
    { $set: ownerSet },
    { new: true },
  ).select("-accessCode");
  if (!updatedOwner) {
    removeUploadedFile(req.file);
    return res.status(404).json({ message: "Owner profile not found" });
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
    updatedOwner.user,
    { $set: userSet },
    { new: true, runValidators: true },
  ).select("-password");

  res.status(200).json({
    message: "Owner has been updated successfully",
    owner: { ...updatedUser._doc, moreData: updatedOwner },
  });
});
/**
 * @desc Delete an owner
 * @route /api/owners/:userId
 * @method DELETE
 * @access public
 */
const deleteOwner = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.params.userId }).populate(
    "user",
    "-password",
  );
  if (!owner) return res.status(404).json({ message: "Owner not found" });
  const { _id, profileImage } = owner.user;
  removeLocalImage(profileImage);

  await Owner.findByIdAndDelete(owner._id);
  await User.findOneAndDelete({ _id });

  res.status(200).json({
    message: "Owner profile has been deleted successfully",
  });
});

module.exports = {
  getAllOwners,
  getOwner,
  createOwner,
  updateOwner,
  deleteOwner,
};
