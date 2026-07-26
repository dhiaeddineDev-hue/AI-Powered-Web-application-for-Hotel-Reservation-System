import { Box, Typography, Chip, Divider, Button, Tooltip } from "@mui/material";
import {
  MdLocationOn,
  MdPerson,
  MdMeetingRoom,
  MdCalendarMonth,
  MdWork,
  MdRateReview,
  MdVisibility,
  MdPayment,
  MdCheckCircle,
  MdEdit,
  MdCancel,
} from "react-icons/md";
import { BiChild } from "react-icons/bi";
import { getBedIcon } from "@/utils/bedIcons";
import { buildImageUrl } from "@/utils/imageUrl";
import { getStatusMeta, getPaymentMeta } from "@/utils/reservationStatus";
import { formatDate } from "@/utils/bookingCalc";
import CountdownTimer from "@/components/features/reservations/CountdownTimer/CountdownTimer";
import { reservationCardStyles } from "@/components/features/reservations/ReservationCard/ReservationCard.styles";

const Detail = ({ icon, label, value }) => (
  <Box sx={reservationCardStyles.detailItem}>
    <Box sx={reservationCardStyles.detailIcon}>{icon}</Box>
    <Box>
      <Typography sx={reservationCardStyles.detailLabel}>{label}</Typography>
      <Typography sx={reservationCardStyles.detailValue}>{value}</Typography>
    </Box>
  </Box>
);

const ReservationCard = ({
  reservation,
  payment,
  hasReview,
  onReview,
  onViewReview,
  onConfirm,
  onEdit,
  onCancel,
}) => {
  const hotel = reservation.hotel || {};
  const roomType = reservation.roomType || {};
  const beds = roomType.beds || [];
  const status = reservation.status;
  const statusMeta = getStatusMeta(status);
  const paymentStatus = payment?.status;
  const paymentMeta = getPaymentMeta(paymentStatus);

  const firstImage = hotel.images?.[0];
  const location = [hotel.address, hotel.city, hotel.country]
    .filter(Boolean)
    .join(", ");

  const showCheckInCountdown = status === "pending" || status === "confirmed";
  const showCheckOutCountdown = status === "checked_in";
  const canReview = status === "checked_out";
  const canConfirm = status === "pending";
  const canEdit = status === "pending" || status === "confirmed";
  const canCancel = status === "pending" || status === "confirmed";

  return (
    <Box sx={reservationCardStyles.card}>
      <Box sx={reservationCardStyles.topBar(statusMeta.color)}>
        <Chip
          label={statusMeta.label}
          color={statusMeta.chip}
          size="small"
          sx={reservationCardStyles.statusChip}
        />
        <Box sx={reservationCardStyles.paymentBadge}>
          <MdPayment size={16} />
          <Typography sx={reservationCardStyles.paymentText}>
            Payment: <strong>{paymentMeta.label}</strong>
          </Typography>
        </Box>
      </Box>

      <Box sx={reservationCardStyles.body}>
        <Box sx={reservationCardStyles.hotelRow}>
          <Box sx={reservationCardStyles.imageWrap}>
            {firstImage ? (
              <Box
                component="img"
                src={buildImageUrl(firstImage)}
                alt={hotel.name}
                sx={reservationCardStyles.image}
              />
            ) : (
              <Box sx={reservationCardStyles.noImage}>No image</Box>
            )}
          </Box>
          <Box sx={reservationCardStyles.hotelInfo}>
            <Typography sx={reservationCardStyles.hotelName}>
              {hotel.name}
            </Typography>
            <Box sx={reservationCardStyles.location}>
              <MdLocationOn size={15} />
              <Typography sx={reservationCardStyles.locationText}>
                {location}
              </Typography>
            </Box>
            <Box sx={reservationCardStyles.roomRow}>
              <Typography sx={reservationCardStyles.roomName}>
                {roomType.name}
              </Typography>
              <Box sx={reservationCardStyles.beds}>
                {beds.map((bed, i) => {
                  const BedIcon = getBedIcon(bed.bedType);
                  return (
                    <Box key={bed._id || i} sx={reservationCardStyles.bedItem}>
                      <BedIcon size={16} />
                      <Typography sx={reservationCardStyles.bedText}>
                        {bed.count} {bed.bedType}
                        {bed.count > 1 ? "s" : ""}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          </Box>
        </Box>

        {showCheckInCountdown ? (
          <CountdownTimer
            target={reservation.checkInDate}
            label="Time until check-in"
            tone="primary"
          />
        ) : null}
        {showCheckOutCountdown ? (
          <CountdownTimer
            target={reservation.checkOutDate}
            label="Time until check-out"
            tone="active"
          />
        ) : null}

        <Divider sx={reservationCardStyles.divider} />

        <Box sx={reservationCardStyles.detailsGrid}>
          <Detail
            icon={<MdCalendarMonth size={18} />}
            label="Check-in"
            value={formatDate(reservation.checkInDate)}
          />
          <Detail
            icon={<MdCalendarMonth size={18} />}
            label="Check-out"
            value={formatDate(reservation.checkOutDate)}
          />
          <Detail
            icon={<MdMeetingRoom size={18} />}
            label="Rooms"
            value={reservation.numberOfRooms}
          />
          <Detail
            icon={<MdPerson size={18} />}
            label="Adults"
            value={reservation.adults}
          />
          {reservation.children ? (
            <Detail
              icon={<BiChild size={18} />}
              label="Children"
              value={reservation.children}
            />
          ) : null}
          <Detail
            icon={<MdWork size={18} />}
            label="For work"
            value={reservation.isForWork ? "Yes" : "No"}
          />
        </Box>

        <Box sx={reservationCardStyles.footer}>
          <Box sx={reservationCardStyles.priceBlock}>
            <Typography sx={reservationCardStyles.priceLine}>
              ${reservation.pricePerNight} / night
            </Typography>
            <Box sx={reservationCardStyles.totalLine}>
              <Typography sx={reservationCardStyles.totalLabel}>
                Total
              </Typography>
              <Typography sx={reservationCardStyles.totalValue}>
                ${reservation.totalPrice}
              </Typography>
            </Box>
          </Box>

          <Box sx={reservationCardStyles.actions}>
            {canConfirm ? (
              <Button
                variant="contained"
                color="primary"
                startIcon={<MdCheckCircle />}
                onClick={() => onConfirm(reservation)}
                sx={reservationCardStyles.actionBtn}
              >
                Confirm
              </Button>
            ) : null}
            {canEdit ? (
              <Button
                variant="outlined"
                color="primary"
                startIcon={<MdEdit />}
                onClick={() => onEdit(reservation)}
                sx={reservationCardStyles.actionBtn}
              >
                Edit
              </Button>
            ) : null}
            {canCancel ? (
              <Button
                variant="outlined"
                color="error"
                startIcon={<MdCancel />}
                onClick={() => onCancel(reservation)}
                sx={reservationCardStyles.actionBtn}
              >
                Cancel
              </Button>
            ) : null}
            {canReview && hasReview ? (
              <Tooltip title="See your review on the Reviews page">
                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<MdVisibility />}
                  onClick={onViewReview}
                  sx={reservationCardStyles.actionBtn}
                >
                  View your review
                </Button>
              </Tooltip>
            ) : canReview ? (
              <Tooltip title="Share your experience">
                <Button
                  variant="contained"
                  color="secondary"
                  startIcon={<MdRateReview />}
                  onClick={() => onReview(reservation)}
                  sx={reservationCardStyles.actionBtn}
                >
                  Write a review
                </Button>
              </Tooltip>
            ) : null}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default ReservationCard;
