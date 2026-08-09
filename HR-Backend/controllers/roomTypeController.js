const asyncHandler = require("express-async-handler");
const {
  RoomType,
  validationCreateRoomType,
  validationUpdateRoomType,
} = require("../models/RoomType");
const { Hotel } = require("../models/Hotel");
const { Reservation } = require("../models/Reservation");
const mongoose = require("mongoose");
const { Owner } = require("../models/Owner");
const { PriceHistory } = require("../models/PriceHistory");
const PricePrediction = require("../models/PricePrediction");

const recomputeHotelMinPrice = async (hotelId) => {
  const result = await RoomType.aggregate([
    { $match: { hotel: new mongoose.Types.ObjectId(hotelId) } },
    { $group: { _id: "$hotel", minPrice: { $min: "$basePrice" } } },
  ]);

  const minPrice = result.length > 0 ? result[0].minPrice : null;
  await Hotel.findByIdAndUpdate(hotelId, { $set: { minPrice } });
  return minPrice;
};

/**
 * @desc Get all room types for a hotel
 * @route /api/roomTypes/hotels/:hotelId
 * @method GET
 * @access private
 */
const getHotelRoomTypes = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner)
    return res.status(404).json({ message: "Owner profile not found" });
  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel) return res.status(404).json({ message: "Hotel not found" });
  if (hotel.owner.toString() !== owner._id.toString())
    return res
      .status(403)
      .json({ message: "You are not authorized to access these Room Types" });
  const roomTypes = await RoomType.find({ hotel: hotel._id }).populate(
    "facilities",
    "name slug -_id",
  );
  if (!roomTypes || roomTypes.length === 0) {
    return res
      .status(404)
      .json({ message: "No room types found for this hotel" });
  }
  res.status(200).json({ roomTypes });
});
/**
 * @desc Get one hotel room type
 * @route /api/roomTypes/:roomTypeId/hotels/:hotelId
 * @method GET
 * @access private
 */
const getRoomType = asyncHandler(async (req, res) => {
  const roomType = await RoomType.findById(req.params.roomTypeId).populate({
    path: "hotel",
    select: "name",
    match: { _id: new mongoose.Types.ObjectId(req.params.hotelId) },
  });
  if (!roomType) {
    return res
      .status(404)
      .json({ message: "Room Type for this hotel not found" });
  }
  res.status(200).json({ roomType });
});
/**
 * @desc Get available room types of a hotel for a guest's search criteria
 * @route /api/roomTypes/hotels/:hotelId/available
 * @method GET
 * @access public
 * @query checkInDate, checkOutDate, adults, children, numberOfRooms
 */
const getAvailableHotelRoomTypes = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;
  const { checkInDate, checkOutDate, adults, children, numberOfRooms } =
    req.query;

  if (!mongoose.isValidObjectId(hotelId))
    return res.status(400).json({ message: "Invalid hotel id" });

  if (!checkInDate || !checkOutDate || !adults || !numberOfRooms)
    return res.status(400).json({
      message:
        "checkInDate, checkOutDate, adults and numberOfRooms are required",
    });

  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
    return res.status(400).json({ message: "Invalid date format" });
  if (start >= end)
    return res
      .status(400)
      .json({ message: "checkOutDate must be after checkInDate" });
  if (start < new Date(new Date().setHours(0, 0, 0, 0)))
    return res
      .status(400)
      .json({ message: "checkInDate cannot be in the past" });

  const adultsNum = parseInt(adults, 10);
  const childrenNum = parseInt(children, 10) || 0;
  const roomsNum = parseInt(numberOfRooms, 10);
  if (adultsNum < 1 || roomsNum < 1)
    return res
      .status(400)
      .json({ message: "adults and numberOfRooms must be at least 1" });

  const hotel = await Hotel.findById(hotelId).select("_id name");
  if (!hotel) return res.status(404).json({ message: "Hotel not found" });

  const totalGuests = adultsNum + childrenNum;
  const capacityNeededPerRoom = Math.ceil(totalGuests / roomsNum);
  const candidates = await RoomType.find({
    hotel: hotelId,
    maxGuests: { $gte: capacityNeededPerRoom },
    totalInventory: { $gte: roomsNum },
  })
    .populate("facilities", "name slug -_id")
    .lean();

  if (candidates.length === 0)
    return res.status(200).json({ hotel: hotel.name, roomTypes: [], count: 0 });

  const candidateIds = candidates.map((rt) => rt._id);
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
  const availableRoomTypes = [];
  for (const rt of candidates) {
    const booked = bookedByRoomType.get(rt._id.toString()) || 0;
    const availableRooms = rt.totalInventory - booked;
    if (availableRooms >= roomsNum) {
      availableRoomTypes.push({
        _id: rt._id,
        name: rt.name,
        category: rt.category,
        beds: rt.beds,
        maxGuests: rt.maxGuests,
        basePrice: rt.basePrice,
        facilities: rt.facilities,
        availableRooms,
      });
    }
  }

  res.status(200).json({
    hotel: hotel.name,
    roomTypes: availableRoomTypes,
  });
});
/**
 * @desc Create a new room type
 * @route /api/roomTypes/hotels/:hotelId
 * @method POST
 * @access private
 */
const createRoomType = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel) {
    return res.status(404).json({ message: "Hotel not found" });
  }
  const { error } = validationCreateRoomType(req.body);
  if (error) {
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  }
  const newRoomType = new RoomType({
    name: req.body.name,
    beds: req.body.beds,
    maxGuests: req.body.maxGuests,
    totalInventory: req.body.totalInventory,
    basePrice: req.body.basePrice,
    facilities: req.body.facilities,
    category: req.body.category,
    hotel: hotel._id,
  });
  const result = await newRoomType.save();
  const today = new Date().toISOString().split("T")[0];
  const priceHistory = new PriceHistory({
    date: today,
    price: result.basePrice,
    source: "manual",
    roomType: result._id,
  });
  await priceHistory.save();
  const minPrice = await recomputeHotelMinPrice(hotel._id);

  res.status(201).json({
    message: "New Room Type for this hotel has been created successfully",
    roomType: result,
    minPrice,
  });
});
/**
 * @desc Update a room type
 * @route /api/roomTypes/:roomTypeId
 * @method PUT
 * @access private
 */
const updateRoomType = asyncHandler(async (req, res) => {
  const { error } = validationUpdateRoomType(req.body);
  if (error) {
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });
  }
  const updateRoomType = await RoomType.findByIdAndUpdate(
    req.params.roomTypeId,
    {
      $set: {
        name: req.body.name,
        beds: req.body.beds,
        maxGuests: req.body.maxGuests,
        totalInventory: req.body.totalInventory,
        basePrice: req.body.basePrice,
        facilities: req.body.facilities,
        category: req.body.category,
      },
    },
    { returnDocument: "after" },
  );
  if (!updateRoomType) {
    return res.status(404).json({ message: "Room Type not found" });
  }
  const today = new Date().toISOString().split("T")[0];
  let priceHistory = await PriceHistory.findOne({ date: today });
  if (!priceHistory) {
    priceHistory = new PriceHistory({
      date: today,
      price: updateRoomType.basePrice,
      source: "manual",
      roomType: updateRoomType._id,
    });
    await priceHistory.save();
  }
  priceHistory.price = updateRoomType.basePrice;
  await priceHistory.save();
  const minPrice = await recomputeHotelMinPrice(updateRoomType.hotel);
  res.status(200).json({
    message: "Room Type for this hotel has been updated successfully",
    roomType: updateRoomType,
    minPrice,
  });
});
/**
 * @desc Delete a room type
 * @route /api/roomTypes/:roomTypeId
 * @method DELETE
 * @access private
 */
const deleteRoomType = asyncHandler(async (req, res) => {
  const roomType = await RoomType.findById(req.params.roomTypeId);
  if (!roomType) {
    return res.status(404).json({ message: "Room Type not found" });
  }
  const minPrice = await recomputeHotelMinPrice(roomType.hotel);
  await PricePrediction.deleteMany({ roomType: roomType._id });
  await PriceHistory.deleteMany({ roomType: roomType._id });
  await RoomType.findByIdAndDelete(roomType._id);
  res.status(200).json({
    message: "Room Type for this hotel has been deleted successfully",
  });
});

module.exports = {
  getHotelRoomTypes,
  getRoomType,
  getAvailableHotelRoomTypes,
  createRoomType,
  updateRoomType,
  deleteRoomType,
};
