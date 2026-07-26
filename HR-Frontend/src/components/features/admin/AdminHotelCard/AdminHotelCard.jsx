import { Box, Typography, IconButton, Tooltip, Chip } from "@mui/material";
import {
  MdVisibility,
  MdDelete,
  MdLocationOn,
  MdPerson,
  MdImageNotSupported,
} from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { adminHotelCardStyles } from "@/components/features/admin/AdminHotelCard/AdminHotelCard.styles";

const AdminHotelCard = ({ hotel, onView, onDelete }) => {
  const images = hotel.images || [];
  const firstImage = images.length > 0 ? buildImageUrl(images[0]) : "";
  const owner = hotel.owner || {};
  const ownerUser = owner.user || {};
  const ownerName =
    `${ownerUser.firstName || ""} ${ownerUser.lastName || ""}`.trim() ||
    "Unassigned";
  const location = [hotel.city, hotel.country].filter(Boolean).join(", ");

  return (
    <Box sx={adminHotelCardStyles.card}>
      <Box sx={adminHotelCardStyles.imageWrap} onClick={() => onView(hotel)}>
        {firstImage ? (
          <Box
            component="img"
            src={firstImage}
            alt={hotel.name}
            sx={adminHotelCardStyles.image}
          />
        ) : (
          <Box sx={adminHotelCardStyles.imagePlaceholder}>
            <MdImageNotSupported size={32} />
          </Box>
        )}
        {hotel.minPrice != null ? (
          <Chip
            label={`from $${hotel.minPrice}`}
            size="small"
            sx={adminHotelCardStyles.priceChip}
          />
        ) : null}
      </Box>

      <Box sx={adminHotelCardStyles.body}>
        <Typography sx={adminHotelCardStyles.name}>{hotel.name}</Typography>

        <Box sx={adminHotelCardStyles.metaItem}>
          <MdLocationOn size={15} />
          <Typography sx={adminHotelCardStyles.metaText}>
            {hotel.address ? `${hotel.address}, ` : ""}
            {location}
          </Typography>
        </Box>

        <Box sx={adminHotelCardStyles.metaItem}>
          <MdPerson size={15} />
          <Typography sx={adminHotelCardStyles.metaText}>
            {ownerName}
          </Typography>
          <Chip
            label={"Owner"}
            size="small"
            sx={adminHotelCardStyles.typeChip("Owner")}
          />
        </Box>

        <Box sx={adminHotelCardStyles.actions}>
          <Tooltip title="View details">
            <IconButton
              size="small"
              color="primary"
              onClick={() => onView(hotel)}
            >
              <MdVisibility />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete hotel">
            <IconButton
              size="small"
              color="error"
              onClick={() => onDelete(hotel)}
            >
              <MdDelete />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};

export default AdminHotelCard;
