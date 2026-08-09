const express = require("express");
const {
  getAllOwners,
  getOwner,
  updateOwner,
  deleteOwner,
  createOwner,
} = require("../controllers/ownerController");
const upload = require("../middlewares/upload");
const {
  verifyTokenAndAdmin,
  verifyTokenAndAuthorization,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/owner
router
  .route("/")
  .get(verifyTokenAndAdmin, getAllOwners)
  .post(verifyTokenAndAdmin, createOwner);
// api/owners/:userId
router
  .route("/:userId")
  .get(verifyTokenAndAuthorization, getOwner)
  .put(verifyTokenAndAuthorization, upload.single("profileImage"), updateOwner)
  .delete(verifyTokenAndAdmin, deleteOwner);

module.exports = router;
