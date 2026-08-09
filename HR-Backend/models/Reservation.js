const mongoose = require("mongoose");
const Joi = require("joi");
const { RoomType } = require("./RoomType");

const reservationStatus = [
  "pending",
  "confirmed",
  "cancelled",
  "checked_in",
  "checked_out",
  "no_show",
];

const ReservationSchema = new mongoose.Schema(
  {
    guest: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Guest",
      required: true,
    },
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },
    checkInDate: {
      type: Date,
      required: true,
    },
    checkOutDate: {
      type: Date,
      required: true,
    },
    numberOfRooms: {
      type: Number,
      required: true,
      min: 1,
      max: 30,
    },
    adults: {
      type: Number,
      required: true,
      min: 1,
      max: 30,

    },
    children: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
      default: 0,
    },
    isForWork: {
      type: Boolean,
      default: false,
    },
    pricePerNight: {
      type: Number,
      required: true,
      min: 0,
    },
    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      required: true,
      enum: reservationStatus,
      default: "pending",
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

ReservationSchema.index({ roomType: 1, checkInDate: 1, checkOutDate: 1 });
ReservationSchema.index({ hotel: 1 });
ReservationSchema.index({ guest: 1 });
ReservationSchema.statics.checkRoomAvailability = async function (
  roomTypeId,
  checkInDate,
  checkOutDate,
  requestedRooms = 1,
  excludeReservationId = null,
) {
  const roomType = await RoomType.findById(roomTypeId).select("totalInventory");
  if (!roomType) throw new Error("RoomType not found");

  const start = new Date(checkInDate);
  const end = new Date(checkOutDate);

  const match = {
    roomType: new mongoose.Types.ObjectId(roomTypeId),
    status: { $in: ["confirmed", "checked_in"] },
    checkInDate: { $lt: end },
    checkOutDate: { $gt: start },
  };
  if (excludeReservationId)
    match._id = { $ne: new mongoose.Types.ObjectId(excludeReservationId) };

  const result = await this.aggregate([
    { $match: match },
    { $group: { _id: null, bookedRooms: { $sum: "$numberOfRooms" } } },
  ]);

  const bookedRooms = result.length > 0 ? result[0].bookedRooms : 0;
  const totalInventory = roomType.totalInventory;
  const availableRooms = Math.max(totalInventory - bookedRooms, 0);
  const occupancyRate =
    totalInventory > 0 ? Number(bookedRooms / totalInventory) : 0;

  return {
    roomType: roomTypeId,
    totalInventory,
    bookedRooms,
    availableRooms,
    occupancyRate,
    requestedRooms,
    isAvailable: availableRooms >= requestedRooms,
  };
};
const Reservation = mongoose.model("Reservation", ReservationSchema);

const validationCreateReservation = (data) => {
  const schema = Joi.object({
    guest: Joi.forbidden(),
    hotel: Joi.forbidden(),
    roomType: Joi.string().required(),
    checkInDate: Joi.date().required(),
    checkOutDate: Joi.date().greater(Joi.ref("checkInDate")).required(),
    numberOfRooms: Joi.number().min(1).max(30).required(),
    adults: Joi.number().min(1).max(30).required(),
    children: Joi.number().min(0).max(10).default(0),
    isForWork: Joi.boolean().default(false),
    pricePerNight: Joi.forbidden(),
    totalPrice: Joi.forbidden(),
    status: Joi.forbidden(),
    cancelledAt: Joi.forbidden(),
  });
  return schema.validate(data);
};

const validationUpdateReservation = (data) => {
  const schema = Joi.object({
    checkInDate: Joi.date(),
    checkOutDate: Joi.date(),
    numberOfRooms: Joi.number().min(1).max(30),
    adults: Joi.number().min(1).max(30),
    children: Joi.number().min(0).max(10),
    isForWork: Joi.boolean().default(false),
  });
  return schema.validate(data);
};

module.exports = {
  Reservation,
  validationCreateReservation,
  validationUpdateReservation,
};
