import {
  Box,
  Typography,
  Chip,
  Divider,
  Button,
  Avatar,
  Tooltip,
} from "@mui/material";
import {
  MdPerson,
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdPeople,
  MdMeetingRoom,
  MdCalendarMonth,
  MdWork,
  MdPayment,
  MdLogin,
  MdLogout,
  MdEventBusy,
  MdAttachMoney,
  MdReplay,
  MdAccessTime,
  MdEventAvailable,
} from "react-icons/md";
import { BiChild } from "react-icons/bi";
import { getBedIcon } from "@/utils/bedIcons";
import { getStatusMeta, getPaymentMeta } from "@/utils/reservationStatus";
import { formatDate } from "@/utils/bookingCalc";
import { ownerReservationCardStyles } from "@/components/features/owner/OwnerReservationCard/OwnerReservationCard.styles";
import { buildImageUrl } from "@/utils/imageUrl";

const resolveGuest = (reservation) => {
  const guest = reservation.guest || {};
  const user = guest.user || guest;
  return {
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    phoneNumber: user.phoneNumber || "",
    country: guest.country || "",
    city: guest.city || "",
    profileImage: user.profileImage || "",
  };
};

const Detail = ({ icon, label, value }) => (
  <Box sx={ownerReservationCardStyles.detailItem}>
    <Box sx={ownerReservationCardStyles.detailIcon}>{icon}</Box>
    <Box>
      <Typography sx={ownerReservationCardStyles.detailLabel}>
        {label}
      </Typography>
      <Typography sx={ownerReservationCardStyles.detailValue}>
        {value}
      </Typography>
    </Box>
  </Box>
);

const OwnerReservationCard = ({
  reservation,
  payment,
  isActing,
  onCheckIn,
  onCheckOut,
  onNoShow,
  onMarkPaid,
  onRefund,
}) => {
  const roomType = reservation.roomType || {};
  const beds = roomType.beds || [];
  const status = reservation.status;
  const statusMeta = getStatusMeta(status);
  const paymentMeta = getPaymentMeta(payment?.status);
  const guest = resolveGuest(reservation);
  const fullName = `${guest.firstName} ${guest.lastName}`.trim() || "Guest";

  const canCheckIn = status === "confirmed";
  const canCheckOut = status === "checked_in";
  const canNoShow = status === "confirmed";
  const canMarkPaid =
    payment?.method === "pay_at_property" && payment?.status === "unpaid";
  const canRefund =
    (status === "no_show" || status === "cancelled") &&
    payment?.status === "paid";

  const hasReservationActions = canCheckIn || canCheckOut || canNoShow;
  const hasPaymentActions = canMarkPaid || canRefund;

  return (
    <Box sx={ownerReservationCardStyles.card}>
      <Box sx={ownerReservationCardStyles.topBar(statusMeta.color)}>
        <Chip
          label={statusMeta.label}
          color={statusMeta.chip}
          size="small"
          sx={ownerReservationCardStyles.statusChip}
        />
        <Box sx={ownerReservationCardStyles.paymentBadge}>
          <MdPayment size={16} />
          <Typography sx={ownerReservationCardStyles.paymentText}>
            {paymentMeta.label}
            {payment?.method ? (
              <Typography
                component="span"
                sx={ownerReservationCardStyles.method}
              >
                {" "}
                · {payment.method === "card" ? "Card" : "At property"}
              </Typography>
            ) : null}
          </Typography>
        </Box>
      </Box>

      <Box sx={ownerReservationCardStyles.body}>
        <Box sx={ownerReservationCardStyles.guestHeader}>
          <Avatar
            src={buildImageUrl(guest.profileImage)}
            sx={ownerReservationCardStyles.avatar}
          >
            {fullName.charAt(0).toUpperCase()}
          </Avatar>
          <Box sx={ownerReservationCardStyles.guestInfo}>
            <Typography sx={ownerReservationCardStyles.guestName}>
              {fullName}
            </Typography>
            <Box sx={ownerReservationCardStyles.guestMeta}>
              {guest.email ? (
                <Box sx={ownerReservationCardStyles.guestMetaItem}>
                  <MdEmail size={14} />
                  <Typography sx={ownerReservationCardStyles.guestMetaText}>
                    {guest.email}
                  </Typography>
                </Box>
              ) : null}
              {guest.phoneNumber ? (
                <Box sx={ownerReservationCardStyles.guestMetaItem}>
                  <MdPhone size={14} />
                  <Typography sx={ownerReservationCardStyles.guestMetaText}>
                    {guest.phoneNumber}
                  </Typography>
                </Box>
              ) : null}
              {guest.city || guest.country ? (
                <Box sx={ownerReservationCardStyles.guestMetaItem}>
                  <MdLocationOn size={14} />
                  <Typography sx={ownerReservationCardStyles.guestMetaText}>
                    {[guest.city, guest.country].filter(Boolean).join(", ")}
                  </Typography>
                </Box>
              ) : null}
            </Box>
          </Box>
        </Box>

        <Box sx={ownerReservationCardStyles.roomRow}>
          <Box sx={ownerReservationCardStyles.roomNameRow}>
            <MdMeetingRoom size={18} />
            <Typography sx={ownerReservationCardStyles.roomName}>
              {roomType.name}
            </Typography>
          </Box>
          <Box sx={ownerReservationCardStyles.beds}>
            {beds.map((bed, i) => {
              const BedIcon = getBedIcon(bed.bedType);
              return (
                <Box key={bed._id || i} sx={ownerReservationCardStyles.bedItem}>
                  <BedIcon size={16} />
                  <Typography sx={ownerReservationCardStyles.bedText}>
                    {bed.count} {bed.bedType}
                    {bed.count > 1 ? "s" : ""}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Divider sx={ownerReservationCardStyles.divider} />

        <Box sx={ownerReservationCardStyles.detailsGrid}>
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
            icon={<MdPeople size={18} />}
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
          <Detail
            icon={<MdAccessTime size={18} />}
            label="Booked on"
            value={formatDate(reservation.createdAt)}
          />
          {reservation.cancelledAt ? (
            <Detail
              icon={<MdEventBusy size={18} />}
              label="Cancelled on"
              value={formatDate(reservation.cancelledAt)}
            />
          ) : null}
          {payment?.paymentDate ? (
            <Detail
              icon={<MdEventAvailable size={18} />}
              label="Paid on"
              value={formatDate(payment.paymentDate)}
            />
          ) : null}
        </Box>

        <Box sx={ownerReservationCardStyles.footer}>
          <Box sx={ownerReservationCardStyles.priceBlock}>
            <Typography sx={ownerReservationCardStyles.priceLine}>
              ${reservation.pricePerNight} / night
            </Typography>
            <Box sx={ownerReservationCardStyles.totalLine}>
              <Typography sx={ownerReservationCardStyles.totalLabel}>
                Total
              </Typography>
              <Typography sx={ownerReservationCardStyles.totalValue}>
                ${reservation.totalPrice}
              </Typography>
            </Box>
          </Box>

          {hasReservationActions || hasPaymentActions ? (
            <Box sx={ownerReservationCardStyles.actions}>
              {canCheckIn ? (
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<MdLogin />}
                  disabled={isActing}
                  onClick={() => onCheckIn(reservation)}
                  sx={ownerReservationCardStyles.successBtn}
                >
                  Check in
                </Button>
              ) : null}
              {canCheckOut ? (
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  startIcon={<MdLogout />}
                  disabled={isActing}
                  onClick={() => onCheckOut(reservation)}
                >
                  Check out
                </Button>
              ) : null}
              {canNoShow ? (
                <Button
                  variant="outlined"
                  color="warning"
                  size="small"
                  startIcon={<MdEventBusy />}
                  disabled={isActing}
                  onClick={() => onNoShow(reservation)}
                >
                  No show
                </Button>
              ) : null}
              {canMarkPaid ? (
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<MdAttachMoney />}
                  disabled={isActing}
                  onClick={() => onMarkPaid(reservation, payment)}
                  sx={ownerReservationCardStyles.successBtn}
                >
                  Mark paid
                </Button>
              ) : null}
              {canRefund ? (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<MdReplay />}
                  disabled={isActing}
                  onClick={() => onRefund(reservation, payment)}
                >
                  Refund
                </Button>
              ) : null}
            </Box>
          ) : null}
        </Box>
      </Box>
    </Box>
  );
};

export default OwnerReservationCard;
