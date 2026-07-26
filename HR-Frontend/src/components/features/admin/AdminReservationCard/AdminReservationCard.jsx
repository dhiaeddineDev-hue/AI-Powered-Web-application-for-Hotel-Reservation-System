import { Box, Typography, Chip, Avatar, Divider } from "@mui/material";
import {
  MdLocationOn,
  MdPerson,
  MdMeetingRoom,
  MdImageNotSupported,
  MdAccessTime,
} from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { getStatusMeta } from "@/utils/reservationStatus";
import { adminReservationCardStyles } from "@/components/features/admin/AdminReservationCard/AdminReservationCard.styles";

const formatDateTime = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminReservationCard = ({ reservation }) => {
  const hotel = reservation.hotel || {};
  const owner = hotel.owner || {};
  const ownerUser = owner.user || {};
  const guest = reservation.guest || {};
  const guestUser = guest.user || guest;
  const roomType = reservation.roomType || {};
  const statusMeta = getStatusMeta(reservation.status);

  const hotelImage =
    hotel.images && hotel.images.length > 0
      ? buildImageUrl(hotel.images[0])
      : "";
  const hotelLocation = [hotel.address, hotel.city, hotel.country]
    .filter(Boolean)
    .join(", ");
  const ownerName =
    `${ownerUser.firstName || ""} ${ownerUser.lastName || ""}`.trim() ||
    "Unassigned";
  const guestName =
    `${guestUser.firstName || ""} ${guestUser.lastName || ""}`.trim() ||
    "Guest";

  return (
    <Box sx={adminReservationCardStyles.card}>
      <Box sx={adminReservationCardStyles.hotelSection}>
        <Box sx={adminReservationCardStyles.hotelImageWrap}>
          {hotelImage ? (
            <Box
              component="img"
              src={hotelImage}
              alt={hotel.name}
              sx={adminReservationCardStyles.hotelImage}
            />
          ) : (
            <Box sx={adminReservationCardStyles.hotelImagePlaceholder}>
              <MdImageNotSupported size={26} />
            </Box>
          )}
        </Box>
        <Box sx={adminReservationCardStyles.hotelInfo}>
          <Typography sx={adminReservationCardStyles.hotelName}>
            {hotel.name || "Hotel"}
          </Typography>
          <Box sx={adminReservationCardStyles.hotelMetaItem}>
            <MdLocationOn size={14} />
            <Typography sx={adminReservationCardStyles.hotelMetaText}>
              {hotelLocation}
            </Typography>
          </Box>
          <Box sx={adminReservationCardStyles.hotelMetaItem}>
            <MdPerson size={14} />
            <Typography sx={adminReservationCardStyles.hotelMetaText}>
              {ownerName}
            </Typography>
            <Chip
              label={"Owner"}
              size="small"
              sx={adminReservationCardStyles.typeChip("Owner")}
            />
          </Box>
        </Box>
        <Chip
          label={statusMeta.label}
          color={statusMeta.chip}
          size="small"
          sx={adminReservationCardStyles.statusChip}
        />
      </Box>

      <Divider sx={adminReservationCardStyles.divider} />

      <Box sx={adminReservationCardStyles.guestSection}>
        <Avatar
          src={buildImageUrl(guestUser.profileImage)}
          sx={adminReservationCardStyles.guestAvatar}
        >
          {guestName.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={adminReservationCardStyles.guestInfo}>
          <Typography sx={adminReservationCardStyles.guestName}>
            {guestName}
          </Typography>
          <Box sx={adminReservationCardStyles.roomRow}>
            <MdMeetingRoom size={14} />
            <Typography sx={adminReservationCardStyles.roomText}>
              {roomType.name || "—"}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box sx={adminReservationCardStyles.footer}>
        <Box sx={adminReservationCardStyles.priceBlock}>
          <Typography sx={adminReservationCardStyles.perNight}>
            ${reservation.pricePerNight} / night
          </Typography>
          <Box sx={adminReservationCardStyles.totalRow}>
            <Typography sx={adminReservationCardStyles.totalLabel}>
              Total
            </Typography>
            <Typography sx={adminReservationCardStyles.totalValue}>
              ${reservation.totalPrice}
            </Typography>
          </Box>
        </Box>
        <Box sx={adminReservationCardStyles.bookedAt}>
          <MdAccessTime size={14} />
          <Typography sx={adminReservationCardStyles.bookedAtText}>
            {formatDateTime(reservation.createdAt)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminReservationCard;
