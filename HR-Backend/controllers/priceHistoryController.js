const asyncHandler = require("express-async-handler");
const {
  PriceHistory,
  validationCreatePriceHistory,
  validationUpdatePriceHistory,
} = require("../models/PriceHistory");
const { RoomType } = require("../models/RoomType");

/**
 * @desc Get price history of a room type
 * @route /api/priceHistory/roomTypes/:roomTypeId
 * @method GET
 * @access private
 */
const getPriceHistory = asyncHandler(async (req, res) => {
  const roomType = await RoomType.findById(req.params.roomTypeId).populate({
    path: "hotel",
    select: "owner",
    populate: { path: "owner", select: "user" },
  });
  if (!roomType) return res.status(404).json({ message: "RoomType not found" });
  const { owner } = roomType.hotel;
  if (owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Price History" });

  const filter = { roomType: roomType._id };
  if (req.query.from || req.query.to) {
    filter.date = {};
    if (req.query.from) filter.date.$gte = new Date(req.query.from);
    if (req.query.to) filter.date.$lte = new Date(req.query.to);
  }
  if (req.query.source) filter.source = req.query.source;

  const history = await PriceHistory.find(filter).sort({ date: -1 });
  res.status(200).json({ priceHistory: history });
});
/**
 * @desc Create a manual price entry for a room type
 * @route /api/priceHistory/roomTypes/:roomTypeId
 * @method POST
 * @access private
 */
const createPriceHistory = asyncHandler(async (req, res) => {
  const { error } = validationCreatePriceHistory(req.body);
  if (error)
    return res
      .status(400)
      .json({
        field: error.details[0].path[0],
        message: error.details[0].message,
      });

  const roomType = await RoomType.findById(req.params.roomTypeId).populate({
    path: "hotel",
    select: "owner",
    populate: { path: "owner", select: "user" },
  });
  if (!roomType) return res.status(404).json({ message: "RoomType not found" });
  const { owner } = roomType.hotel;
  if (owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Price History" });

  const priceHistory = new PriceHistory({
    roomType: roomType._id,
    date: req.body.date,
    price: req.body.price,
    source: "manual",
  });

  const result = await priceHistory.save();
  res.status(201).json({ priceHistory: result });
});

module.exports = { getPriceHistory, createPriceHistory };
