const express = require("express");
const {
  getAllGuests,
  getGuest,
  updateGuest,
  deleteGuest,
} = require("../controllers/guestController");
const upload = require("../middlewares/upload");
const {
  verifyTokenAndAdmin,
  verifyTokenAndAuthorization,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/guests
router.get("/", verifyTokenAndAdmin, getAllGuests);
// api/guests/:userId
router
  .route("/:userId")
  .get(verifyTokenAndAuthorization, getGuest)
  .put(verifyTokenAndAuthorization, upload.single("profileImage"), updateGuest)
  .delete(verifyTokenAndAdmin, deleteGuest);

module.exports = router;
