const asyncHandler = require("express-async-handler");
const {
  Admin,
  validationCreateAdmin,
  validationUpdateAdmin,
} = require("../models/Admin");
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
 * @desc Create an admin
 * @route /api/facilities
 * @method POST
 * @access private
 */
const createAdmin = asyncHandler(async (req, res) => {
  const { userData, adminData } = req.body;
  const valUser = validationCreateUser(userData);
  const valAdmin = validationCreateAdmin(adminData);

  if (valUser.error)
    return res.status(400).json({
      field: valUser.error.details[0].path[0],
      message: valUser.error.details[0].message,
    });

  if (valAdmin.error)
    return res.status(400).json({
      field: valAdmin.error.details[0].path[0],
      message: valAdmin.error.details[0].message,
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
    type: "admin",
    username: userData.username,
    password: hashedPassword,
  });
  const genAccessCode = generateAccessCode("ADM");
  const newAdmin = new Admin({
    role: adminData.role,
    accessCode: genAccessCode,
    user: user._id,
  });
  const userResult = await user.save();
  const adminResult = await newAdmin.save();
  const { password, ...others } = userResult._doc;
  const { accessCode, ...adminOther } = adminResult._doc;
  res.status(201).json({
    message: "New Admin has been created successfully",
    admin: { ...others, moreData: adminOther },
  });
});
/**
 * @desc Update a geust (profile data + optional profile image)
 * @route /api/admin/:userId
 * @method PUT
 * @access private
 * @contentType multipart/form-data
 *   - userData:  JSON string of user fields
 *   - adminData: JSON string of admin fields
 *   - profileImage: optional image file
 */
const updateAdmin = asyncHandler(async (req, res) => {
  let userData, adminData;
  try {
    userData = safeParse(req.body.userData, "userData") || {};
    adminData = safeParse(req.body.adminData, "adminData") || {};
  } catch (err) {
    removeUploadedFile(req.file);
    return res.status(400).json({ message: err.message });
  }

  const valUser = validationUpdateUser(userData);
  const valAdmin = validationUpdateAdmin(adminData);
  if (valUser.error) {
    removeUploadedFile(req.file);
    return res.status(400).json({
      field: valUser.error.details[0].path[0],
      message: valUser.error.details[0].message,
    });
  }
  if (valAdmin.error) {
    removeUploadedFile(req.file);
    return res.status(400).json({
      field: valAdmin.error.details[0].path[0],
      message: valAdmin.error.details[0].message,
    });
  }
  const adminSet = {};
  if (adminData["role"] !== undefined) {
    adminSet["role"] = adminData["role"];
  }
  const updatedAdmin = await Admin.findOneAndUpdate(
    { user: req.params.userId },
    { $set: adminSet },
    { new: true },
  );
  if (!updatedAdmin) {
    removeUploadedFile(req.file);
    return res.status(404).json({ message: "Admin profile not found" });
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
    updatedAdmin.user,
    { $set: userSet },
    { new: true, runValidators: true },
  ).select("-password");
  res.status(200).json({
    message: "Admin has been updated successfully",
    admin: { ...updatedUser._doc, moreData: updatedAdmin },
  });
});
/**
 * @desc Delete an Admin
 * @route /api/admin/:userId
 * @method DELETE
 * @access private
 */
const deleteAdmin = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ message: "Admin not found" });
  removeLocalImage(user.profileImage);
  await Admin.findOneAndDelete({ user: user._id });
  await User.findByIdAndDelete(user._id);
  res.status(200).json({
    message: "Admin profile has been deleted successfully",
  });
});

module.exports = {
  createAdmin,
  updateAdmin,
  deleteAdmin,
};
