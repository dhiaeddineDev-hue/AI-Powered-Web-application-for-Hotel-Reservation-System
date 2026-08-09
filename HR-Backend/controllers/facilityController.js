const asyncHandler = require("express-async-handler");
const {
  Facility,
  validationCreateFacility,
  validationUpdateFacility,
} = require("../models/Facility");
const { Hotel } = require("../models/Hotel");
const { RoomType } = require("../models/RoomType");

/**
 * @desc Get all facilities
 * @route /api/facilities
 * @method GET
 * @access private
 */
const getAllFacilities = asyncHandler(async (req, res) => {
  const facilities = await Facility.find();
  if (!facilities || facilities.length === 0)
    return res.status(404).json({ message: "Facilities not fount" });
  res.status(200).json({ facilities });
});

/**
 * @desc Create a facility
 * @route /api/facilities
 * @method POST
 * @access private
 */
const createFacility = asyncHandler(async (req, res) => {
  const { error } = validationCreateFacility(req.body);
  if (error) {
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  }
  const slug = String(req.body.name).toLowerCase().replace(/\s+/g, "-");
  const newFacility = new Facility({
    name: req.body.name,
    slug: slug,
    type: req.body.type,
  });
  const result = await newFacility.save();
  res.status(201).json({
    message: "New Facility has been created successfully",
    facility: newFacility,
  });
});
/**
 * @desc Update a facility
 * @route /api/facilities/:facilityId
 * @method PUT
 * @access private
 */
const updateFacility = asyncHandler(async (req, res) => {
  const { error } = validationUpdateFacility(req.body);
  if (error) {
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  }
  const slug = String(req.body.name).toLowerCase().replace(" ", "-");
  const updateFacility = await Facility.findByIdAndUpdate(
    req.params.facilityId,
    {
      $set: {
        name: req.body.name,
        slug: slug,
        type: req.body.type,
      },
    },
    { new: true },
  );
  if (!updateFacility) {
    return res.status(404).json({ message: "Facility not found" });
  }
  res.status(200).json({
    message: "Facility has been updated successfully",
    facility: updateFacility,
  });
});
/**
 * @desc Delete a facility
 * @route /api/facilities/:facilityId
 * @method DELETE
 * @access private
 */
const deleteFacility = asyncHandler(async (req, res) => {
  await Facility.findByIdAndDelete(req.params.facilityId);
  if (!deleteFacility) {
    return res.status(404).json({ message: "Facility not found" });
  }
  res.status(200).json({
    message: "Facility has been deleted successfully",
  });
});

module.exports = {
  getAllFacilities,
  createFacility,
  updateFacility,
  deleteFacility,
};
