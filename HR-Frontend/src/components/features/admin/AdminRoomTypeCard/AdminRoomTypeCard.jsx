import { Box, Typography, Chip, Divider } from "@mui/material";
import { MdPeople, MdMeetingRoom } from "react-icons/md";
import { getBedIcon } from "@/utils/bedIcons";
import { getFacilityIcon } from "@/utils/facilityIcons";
import { adminRoomTypeCardStyles } from "@/components/features/admin/AdminRoomTypeCard/AdminRoomTypeCard.styles";

const AdminRoomTypeCard = ({ roomType }) => {
  const beds = roomType.beds || [];
  const facilities = roomType.facilities || [];

  return (
    <Box sx={adminRoomTypeCardStyles.card}>
      <Box sx={adminRoomTypeCardStyles.header}>
        <Typography sx={adminRoomTypeCardStyles.name}>
          {roomType.name}
        </Typography>
        {roomType.category ? (
          <Chip
            label={roomType.category}
            size="small"
            sx={adminRoomTypeCardStyles.categoryChip}
          />
        ) : null}
      </Box>

      <Box sx={adminRoomTypeCardStyles.metaRow}>
        <Box sx={adminRoomTypeCardStyles.metaItem}>
          <MdPeople size={18} />
          <Typography sx={adminRoomTypeCardStyles.metaText}>
            Max {roomType.maxGuests} guests
          </Typography>
        </Box>
        {beds.map((bed, i) => {
          const BedIcon = getBedIcon(bed.bedType);
          return (
            <Box key={bed._id || i} sx={adminRoomTypeCardStyles.metaItem}>
              <BedIcon size={18} />
              <Typography sx={adminRoomTypeCardStyles.metaText}>
                {bed.count} {bed.bedType}
                {bed.count > 1 ? "s" : ""}
              </Typography>
            </Box>
          );
        })}
        <Box sx={adminRoomTypeCardStyles.metaItem}>
          <MdMeetingRoom size={18} />
          <Typography sx={adminRoomTypeCardStyles.metaText}>
            {roomType.totalInventory} rooms total
          </Typography>
        </Box>
      </Box>

      {facilities.length > 0 ? (
        <Box sx={adminRoomTypeCardStyles.facilities}>
          {facilities.map((facility, i) => {
            const Icon = getFacilityIcon(facility);
            return (
              <Chip
                key={facility._id || facility.slug || i}
                icon={<Icon size={15} />}
                label={facility.name}
                size="small"
                variant="outlined"
                sx={adminRoomTypeCardStyles.facilityChip}
              />
            );
          })}
        </Box>
      ) : null}

      <Box sx={adminRoomTypeCardStyles.spacer} />

      <Divider sx={adminRoomTypeCardStyles.divider} />

      <Box sx={adminRoomTypeCardStyles.priceRow}>
        <Typography sx={adminRoomTypeCardStyles.priceLabel}>
          Base price
        </Typography>
        <Typography sx={adminRoomTypeCardStyles.priceValue}>
          ${roomType.basePrice}
          <Typography component="span" sx={adminRoomTypeCardStyles.perNight}>
            {" "}
            / night
          </Typography>
        </Typography>
      </Box>
    </Box>
  );
};

export default AdminRoomTypeCard;
