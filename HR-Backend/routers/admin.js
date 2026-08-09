const express = require("express");
const {
  createAdmin,
  updateAdmin,
  deleteAdmin,
} = require("../controllers/adminController");
const upload = require("../middlewares/upload");
const {
  verifyTokenAndAuthorization,
  verifyTokenAndAdmin,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/admin
router.post("/", createAdmin);
// api/admin/:userId
router
  .route("/:userId")
  .put(verifyTokenAndAuthorization, upload.single("profileImage"), updateAdmin)
  .delete(verifyTokenAndAdmin, deleteAdmin);

module.exports = router;
