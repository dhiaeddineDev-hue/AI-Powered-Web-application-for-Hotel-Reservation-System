const asyncHandler = require("express-async-handler");
const {
  Hotel,
  validationCreateHotel,
  validationUpdateHotel,
  validationSearchHotels,
} = require("../models/Hotel");
const { Owner } = require("../models/Owner");
const { RoomType } = require("../models/RoomType");
const { Reservation } = require("../models/Reservation");
const { Review } = require("../models/Review");
const {
  filesToPublicPaths,
  removeUploadedFiles,
  removeLocalImages,
  safeParse,
} = require("../utils/parseMultipartBody");

const getHotelReviews = async (hotel) => {
  const reviewResult = await Review.aggregate([
    { $match: { hotel: hotel._id } },
    {
      $group: {
        _id: null,
        numReviews: { $sum: 1 },
        avgStarRating: { $avg: "$starRating" },
        avgStaffRating: { $avg: "$staffRating" },
        avgFacilitiesRating: { $avg: "$facilitiesRating" },
        avgCleanlinessRating: { $avg: "$cleanlinessRating" },
        avgLocationRating: { $avg: "$locationRating" },
        avgComfortRating: { $avg: "$comfortRating" },
        avgValueForManyRating: { $avg: "$valueForManyRating" },
        avgCategoriesRating: { $avg: "$categoriesRating" },
      },
    },
  ]);
  return { ...hotel._doc, review: reviewResult[0] };
};
/**
 * @desc Get all hotels
 * @route /api/hotels
 * @method GET
 * @access public
 */
const getAllHotels = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find()
    .populate({
      path: "owner",
      select: "user",
      populate: {
        path: "user",
        select: "firstName lastName profileImage",
      },
    })
    .sort({ country: 1 });
  if (!hotels || hotels.length === 0)
    return res.status(404).json({ message: "Hotels not found" });
  const hotelsWithReviews = await Promise.all(
    hotels.map(async (hotel) => await getHotelReviews(hotel)),
  );
  res.status(200).json({ hotels: hotelsWithReviews });
});
/**
 * @desc Search available hotels by text, date range, guests and rooms
 * @route /api/hotels/search
 * @method GET
 * @access public
 * @query text, checkInDate, checkOutDate, adults, children, numberOfRooms
 */
const searchHotels = asyncHandler(async (req, res) => {
  const { error } = validationSearchHotels(req.query);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  const { text, checkInDate, checkOutDate, adults, children, numberOfRooms } =
    req.query;
  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  const adultsNum = parseInt(adults, 10);
  const childrenNum = parseInt(children, 10) || 0;
  const roomsNum = parseInt(numberOfRooms, 10);
  const totalGuests = adultsNum + childrenNum;
  const capacityNeededPerRoom = Math.ceil(totalGuests / roomsNum);
  const parts = text
    .split(",")
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (parts.length === 0)
    return res.status(400).json({ message: "Invalid search text" });

  const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const andConditions = parts.map((part) => {
    const regex = new RegExp(escapeRegex(part), "i");
    return { $or: [{ name: regex }, { city: regex }, { country: regex }] };
  });

  const matchedHotels = await Hotel.find({ $and: andConditions });

  if (matchedHotels.length === 0)
    return res.status(200).json({ hotels: [], count: 0 });

  const hotelsWithReviews = await Promise.all(
    matchedHotels.map(async (hotel) => await getHotelReviews(hotel)),
  );
  const hotelIds = hotelsWithReviews.map((h) => h._id);
  const candidateRoomTypes = await RoomType.find({
    hotel: { $in: hotelIds },
    maxGuests: { $gte: capacityNeededPerRoom },
    totalInventory: { $gte: roomsNum },
  })
    .select("_id hotel totalInventory")
    .lean();

  if (candidateRoomTypes.length === 0)
    return res.status(200).json({ hotels: [], count: 0 });

  const candidateIds = candidateRoomTypes.map((rt) => rt._id);

  const overlap = await Reservation.aggregate([
    {
      $match: {
        roomType: { $in: candidateIds },
        status: { $in: ["confirmed", "checked_in"] },
        checkInDate: { $lt: end },
        checkOutDate: { $gt: start },
      },
    },
    { $group: { _id: "$roomType", booked: { $sum: "$numberOfRooms" } } },
  ]);

  const bookedByRoomType = new Map(
    overlap.map((o) => [o._id.toString(), o.booked]),
  );

  const availableHotelIds = new Set();
  for (const rt of candidateRoomTypes) {
    const booked = bookedByRoomType.get(rt._id.toString()) || 0;
    const free = rt.totalInventory - booked;
    if (free >= roomsNum) availableHotelIds.add(rt.hotel.toString());
  }

  const availableHotels = hotelsWithReviews.filter((h) =>
    availableHotelIds.has(h._id.toString()),
  );

  res
    .status(200)
    .json({ hotels: availableHotels, count: availableHotels.length });
});
/**
 * @desc Get one hotel by hotelId
 * @route /api/hotels/:hotelId
 * @method GET
 * @access public
 */
const getHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.hotelId)
    .populate("facilities", "name slug -_id")
    .populate({
      path: "owner",
      select: "user",
      populate: {
        path: "user",
        select: "firstName lastName profileImage",
      },
    });
  if (!hotel) return res.status(404).json({ message: "Hotel not found" });
  const roomTypes = await RoomType.find({ hotel: hotel._id }).populate(
    "facilities",
    "name slug -_id",
  );
  const hotelWithReview = await getHotelReviews(hotel);
  res.status(200).json({ hotel: { ...hotelWithReview, roomTypes: roomTypes } });
});

/**
 * @desc Get your hotel (hotel owner)
 * @route /api/hotels/me
 * @method GET
 * @access private
 */
const getMyHotel = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner)
    return res.status(404).json({ message: "Owner profile not found" });
  const hotel = await Hotel.findOne({ owner: owner._id }).populate(
    "facilities",
    "name slug -_id",
  );
  if (!hotel) return res.status(404).json({ message: "Your Hotel not found" });
  const hotelWithReview = await getHotelReviews(hotel);
  res.status(200).json({ hotel: hotelWithReview });
});

/**
 * @desc Create a new hotel — images are ADDED only
 * @route /api/hotels
 * @method POST
 * @access private
 * @contentType multipart/form-data
 *   - text fields: name, country, city, description, address, minPrice, ownerId
 *   - facilities: JSON string array (optional)
 *   - images: one or more image files (field name "images")
 */
const createHotel = asyncHandler(async (req, res) => {
  let facilities;
  try {
    facilities = safeParse(req.body.facilities, "facilities") || [];
  } catch (err) {
    removeUploadedFiles(req.files);
    return res.status(400).json({ message: err.message });
  }

  const images = filesToPublicPaths(req.files);

  const payload = {
    name: req.body.name,
    country: req.body.country,
    city: req.body.city,
    description: req.body.description,
    address: req.body.address,
    owner: req.body.owner,
    facilities,
    images,
  };

  const { error } = validationCreateHotel(payload);
  if (error) {
    removeUploadedFiles(req.files);
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  }

  const owner = await Owner.findById(payload.owner);
  if (!owner) {
    removeUploadedFiles(req.files);
    return res.status(404).json({ message: "Owner for this Hotel not found" });
  }

  const newHotel = new Hotel({ ...payload, owner: owner._id });
  const result = await newHotel.save();

  res.status(201).json({
    message: "New Hotel has been created successfully",
    hotel: result,
  });
});

/**
 * @desc Update a hotel of owner — ADD new images and/or REMOVE specific old ones
 * @route /api/hotels/me
 * @method PUT
 * @access private
 * @contentType multipart/form-data
 *   - text fields: any hotel field to update (optional)
 *   - facilities: JSON string array (optional)
 *   - imagesToRemove: JSON string array of image paths to delete (optional)
 *   - images: one or more NEW image files to add (optional)
 */
const updateMyHotel = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner)
    return res.status(404).json({ message: "Owner profile not found" });
  let facilities, imagesToRemove;
  try {
    facilities = safeParse(req.body.facilities, "facilities");
    imagesToRemove = safeParse(req.body.imagesToRemove, "imagesToRemove") || [];
  } catch (err) {
    removeUploadedFiles(req.files);
    return res.status(400).json({ message: err.message });
  }

  const hotel = await Hotel.findOne({ owner: owner._id });
  if (!hotel) {
    removeUploadedFiles(req.files);
    return res.status(404).json({ message: "Hotel not found" });
  }
  const newImages = filesToPublicPaths(req.files);
  const removeSet = new Set(imagesToRemove);
  const keptImages = hotel.images.filter((img) => !removeSet.has(img));
  const nextImages = [...keptImages, ...newImages];

  if (nextImages.length === 0) {
    removeUploadedFiles(req.files);
    return res
      .status(400)
      .json({ message: "A hotel must have at least one image" });
  }

  const updateSet = {};
  for (const key of ["name", "country", "city", "description", "address"]) {
    if (req.body[key] !== undefined) updateSet[key] = req.body[key];
  }
  if (facilities !== undefined) updateSet.facilities = facilities;
  updateSet.images = nextImages;

  const { error } = validationUpdateHotel(updateSet);
  if (error) {
    removeUploadedFiles(req.files);
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  }

  const updatedHotel = await Hotel.findByIdAndUpdate(
    hotel._id,
    { $set: updateSet },
    { new: true, runValidators: true },
  );
  const actuallyRemoved = hotel.images.filter((img) => removeSet.has(img));
  removeLocalImages(actuallyRemoved);

  res.status(200).json({
    message: "Hotel has been updated successfully",
    hotel: updatedHotel,
  });
});
/**
 * @desc delete a hotel
 * @route /api/hotels/:hotelId
 * @method DELETE
 * @access public
 */
const deleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel) return res.status(404).json({ message: "Hotel not found" });
  removeLocalImages(hotel.images);
  await RoomType.deleteMany({ hotel: hotel._id });
  await Hotel.findByIdAndDelete(hotel._id);
  res.status(200).json({
    message: "Hotel and its Room Types have been deleted successfully",
  });
});

module.exports = {
  getHotelReviews,
  getAllHotels,
  searchHotels,
  getHotel,
  getMyHotel,
  createHotel,
  updateMyHotel,
  deleteHotel,
};
