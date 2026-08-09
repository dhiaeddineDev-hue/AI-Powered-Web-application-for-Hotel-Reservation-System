const asyncHandler = require("express-async-handler");
const {
  Reservation,
  validationCreateReservation,
  validationUpdateReservation,
} = require("../models/Reservation");
const { RoomType } = require("../models/RoomType");
const { Guest } = require("../models/Guest");
const { Hotel } = require("../models/Hotel");
const { Payment } = require("../models/Payment");
const { Owner } = require("../models/Owner");
/**
 * @desc Get all reservations
 * @route /api/reservations
 * @method GET
 * @access private (admin)
 */
const getAllReservations = asyncHandler(async (req, res) => {
  const reservations = await Reservation.find()
    .populate({
      path: "guest",
      select: "user",
      populate: {
        path: "user",
        select: "firstName lastName profileImage",
      },
    })
    .populate({
      path: "hotel",
      select: "name address city country address images owner",
      populate: {
        path: "owner",
        select: "user",
        populate: {
          path: "user",
          select: "firstName lastName",
        },
      },
    })
    .populate("roomType", "name")
    .select("status pricePerNight totalPrice createdAt")
    .sort({ createdAt: -1 });

  res.status(200).json({ reservations });
});
/**
 * @desc Get reservations of a hotel
 * @route /api/reservations/hotels/:hotelId
 * @method GET
 * @access private
 */
const getHotelReservations = asyncHandler(async (req, res) => {
  const owner = await Owner.findOne({ user: req.user.id });
  if (!owner)
    return res.status(404).json({ message: "Owner profile not found" });
  const hotel = await Hotel.findById(req.params.hotelId);
  if (!hotel) return res.status(404).json({ message: "Hotel not found" });
  if (hotel.owner.toString() !== owner._id.toString())
    return res
      .status(403)
      .json({ message: "You are not authorized to access these Reservations" });

  const filter = { hotel: req.params.hotelId };
  if (req.query.status) filter.status = req.query.status;

  const reservations = await Reservation.find(filter)
    .populate({
      path: "guest",
      select: "country city",
      populate: {
        path: "user",
        select: "firstName lastName email phoneNumber profileImage",
      },
    })
    .populate("roomType")
    .sort({ createdAt: -1 });

  res.status(200).json({ reservations });
});
/**
 * @desc Get reservations of the logged-in guest
 * @route /api/reservations/me
 * @method GET
 * @access private
 */
const getMyReservations = asyncHandler(async (req, res) => {
  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const reservations = await Reservation.find({ guest: guest._id })
    .populate("hotel", "name address city country images")
    .populate("roomType", "name beds")
    .sort({ createdAt: -1 });
  res.status(200).json({ reservations });
});

/**
 * @desc Get a single reservation by id
 * @route /api/reservations/:reservId
 * @method GET
 * @access private
 */
const getReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.reservId)
    .populate({
      path: "guest",
      select: "country city user",
      populate: {
        path: "user",
        select: "firstName lastName email phoneNumber",
      },
    })
    .populate({
      path: "hotel",
      populate: {
        path: "owner",
        select: "user -_id",
      },
    })
    .populate("roomType");
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });
  const guestUserId = reservation.guest.user._id;
  const ownerUserId = reservation.hotel.owner.user;
  const isGuestOwner =
    reservation.guest && guestUserId.toString() === req.user.id;
  const isHotelOwner =
    reservation.hotel && ownerUserId.toString() === req.user.id;
  if (!isGuestOwner && !isHotelOwner)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Reservation" });
  res.status(200).json({ reservation });
});
/**
 * @desc Create a new reservation
 * @route /api/reservations
 * @method POST
 * @access private
 */
const createReservation = asyncHandler(async (req, res) => {
  const { error } = validationCreateReservation(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const guest = await Guest.findOne({ user: req.user.id });
  if (!guest)
    return res.status(404).json({ message: "Guest profile not found" });

  const roomType = await RoomType.findById(req.body.roomType);
  if (!roomType) return res.status(404).json({ message: "RoomType not found" });

  const { checkInDate, checkOutDate, numberOfRooms } = req.body;

  const availability = await Reservation.checkRoomAvailability(
    roomType._id,
    checkInDate,
    checkOutDate,
    numberOfRooms,
  );
  console.log("isAvailable: ", availability.isAvailable ? "yes" : "no");
  if (!availability.isAvailable)
    return res.status(409).json({
      message: "Not enough rooms available for the selected dates",
      availableRooms: availability.availableRooms,
    });

  const nights = Math.ceil(
    (new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24),
  );
  const pricePerNight = roomType.basePrice;
  const totalPrice = pricePerNight * nights * numberOfRooms;

  const reservation = new Reservation({
    guest: guest._id,
    hotel: roomType.hotel,
    roomType: roomType._id,
    checkInDate: checkInDate,
    checkOutDate: checkOutDate,
    numberOfRooms: numberOfRooms,
    adults: req.body.adults,
    children: req.body.children,
    isForWork: req.body.isForWork,
    pricePerNight: pricePerNight,
    totalPrice: totalPrice,
  });

  const result = await reservation.save();
  res.status(201).json({ reservation: result });
});
/**
 * @desc Update a reservation
 * @route /api/reservations/:reservId
 * @method PUT
 * @access private
 */
const updateReservation = asyncHandler(async (req, res) => {
  const { error } = validationUpdateReservation(req.body);
  if (error)
    return res.status(400).json({
      field: error.details[0].path[0],
      message: error.details[0].message,
    });

  const reservation = await Reservation.findById(req.params.reservId)
    .populate("guest")
    .populate("hotel", "name address city country images")
    .populate("roomType", "name beds");
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });

  if (reservation.guest.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Reservation" });

  if (!["pending", "confirmed"].includes(reservation.status))
    return res
      .status(400)
      .json({ message: "Reservation can no longer be modified" });

  if (req.body.adults !== undefined) reservation.adults = req.body.adults;
  if (req.body.children !== undefined) reservation.children = req.body.children;
  const checkInDate = req.body.checkInDate || reservation.checkInDate;
  const checkOutDate = req.body.checkOutDate || reservation.checkOutDate;
  const numberOfRooms = req.body.numberOfRooms || reservation.numberOfRooms;

  if (new Date(checkOutDate) <= new Date(checkInDate))
    return res
      .status(400)
      .json({ message: "checkOutDate must be after checkInDate" });

  const datesOrRoomsChanged =
    req.body.checkInDate !== undefined ||
    req.body.checkOutDate !== undefined ||
    req.body.numberOfRooms !== undefined;

  if (datesOrRoomsChanged) {
    const availability = await Reservation.checkRoomAvailability(
      reservation.roomType,
      checkInDate,
      checkOutDate,
      numberOfRooms,
      reservation._id,
    );
    if (!availability.isAvailable)
      return res.status(409).json({
        message: "Not enough rooms available for the selected dates",
        availableRooms: availability.availableRooms,
      });

    const nights = Math.ceil(
      (new Date(checkOutDate) - new Date(checkInDate)) / (1000 * 60 * 60 * 24),
    );
    reservation.checkInDate = checkInDate;
    reservation.checkOutDate = checkOutDate;
    reservation.numberOfRooms = numberOfRooms;
    reservation.totalPrice = reservation.pricePerNight * nights * numberOfRooms;
  }
  reservation.isForWork = req.body.isForWork;
  const updatedReservation = await reservation.save();
  res.status(200).json({
    message: "Your reservation updated successfully",
    reservation: updatedReservation,
  });
});
/**
 * @desc Mark a reservation as checked-in
 * @route /api/reservations/:reservId/checkIn
 * @method PATCH
 * @access private
 */
const checkInReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.reservId).populate({
    path: "hotel",
    populate: {
      path: "owner",
      select: "user -_id",
    },
  });
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });
  const { owner } = reservation.hotel;
  if (owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Reservation" });

  if (reservation.status !== "confirmed")
    return res
      .status(400)
      .json({ message: "Only confirmed reservations can be checked in" });

  reservation.status = "checked_in";
  const result = await reservation.save();
  res.status(200).json({ message: "Guest checked in", reservation: result });
});

/**
 * @desc Mark a reservation as checked-out
 * @route /api/reservations/:reservId/checkOut
 * @method PATCH
 * @access private
 */
const checkOutReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.reservId).populate({
    path: "hotel",
    populate: {
      path: "owner",
      select: "user -_id",
    },
  });
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });
  const { owner } = reservation.hotel;
  if (owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Reservation" });

  if (reservation.status !== "checked_in")
    return res
      .status(400)
      .json({ message: "Only checked-in reservations can be checked out" });

  reservation.status = "checked_out";
  const result = await reservation.save();
  res.status(200).json({ message: "Guest checked out", reservation: result });
});

/**
 * @desc Mark a reservation as no-show
 * @route /api/reservations/:reservId/noShow
 * @method PATCH
 * @access private
 */
const markNoShow = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.reservId).populate({
    path: "hotel",
    populate: {
      path: "owner",
      select: "user -_id",
    },
  });
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });
  const { owner } = reservation.hotel;
  if (owner.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to access this Reservation" });

  if (reservation.status !== "confirmed")
    return res.status(400).json({
      message: "Only confirmed reservations can be marked as no-show",
    });

  reservation.status = "no_show";
  const result = await reservation.save();
  res
    .status(200)
    .json({ message: "Reservation marked as no-show", reservation: result });
});
/**
 * @desc Cancel a reservation
 * @route /api/reservations/:reservId/cancel
 * @method PATCH
 * @access private
 */
const cancelReservation = asyncHandler(async (req, res) => {
  const reservation = await Reservation.findById(req.params.reservId).populate(
    "guest",
  );
  if (!reservation)
    return res.status(404).json({ message: "Reservation not found" });

  if (reservation.guest.user.toString() !== req.user.id)
    return res
      .status(403)
      .json({ message: "You are not authorized to cancel this Reservation" });

  if (!["pending", "confirmed"].includes(reservation.status))
    return res
      .status(400)
      .json({ message: "Your Reservation cannot be cancelled at this stage" });
  reservation.status = "cancelled";
  reservation.cancelledAt = Date.now();
  const result = await reservation.save();
  res.status(200).json({
    message: "Reservation cancelled successfully",
    reservation: result,
  });
});

module.exports = {
  getAllReservations,
  getHotelReservations,
  createReservation,
  getMyReservations,
  getReservation,
  updateReservation,
  checkInReservation,
  checkOutReservation,
  markNoShow,
  cancelReservation,
};
