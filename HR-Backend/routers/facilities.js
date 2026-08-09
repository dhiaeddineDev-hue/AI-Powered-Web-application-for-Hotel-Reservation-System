const express = require("express");
const {
  getAllFacilities,
  createFacility,
  updateFacility,
  deleteFacility,
} = require("../controllers/facilityController");
const {
  verifyTokenAndAdmin,
  verifyTokenAndRole,
} = require("../middlewares/verifyToken");

const router = express.Router();
// api/facilities
router
  .route("/")
  .get(verifyTokenAndRole("admin", "owner"), getAllFacilities)
  .post(verifyTokenAndRole("admin", "owner"), createFacility);
// api/facilities/:facilityId
router
  .route("/:facilityId")
  .put(verifyTokenAndRole("admin", "owner"), updateFacility)
  .delete(verifyTokenAndRole("admin", "owner"), deleteFacility);

module.exports = router;
