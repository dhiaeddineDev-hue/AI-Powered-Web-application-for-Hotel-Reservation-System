import { useState } from "react";
import { Box, Typography, Button, Chip, Popover } from "@mui/material";
import {
  MdPeople,
  MdTrendingUp,
  MdTrendingDown,
  MdTrendingFlat,
  MdInfoOutline,
} from "react-icons/md";
import { getBedIcon } from "@/utils/bedIcons";
import { getFacilityIcon } from "@/utils/facilityIcons";
import { roomTypeCardStyles } from "@/components/features/hotels/RoomTypeCard/RoomTypeCard.styles";
import { useSelector } from "react-redux";
import { selectSearchCriteria } from "@/features/HotelSlice";
import { useAuthGuard } from "@/hooks/useAuthGuard";

const trendIcon = (trend) => {
  if (trend === "increase") return <MdTrendingUp />;
  if (trend === "decrease") return <MdTrendingDown />;
  return <MdTrendingFlat />;
};

const trendColor = (trend) => {
  if (trend === "increase") return "#D9534F";
  if (trend === "decrease") return "#1A8754";
  return "#C9A24B";
};
const formatDate = (date) =>
  date
    ? date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";
const RoomTypeCard = ({ roomType, prediction, onBook }) => {
  const { isAuthenticated, requireAuth } = useAuthGuard();
  const [reasonsAnchor, setReasonsAnchor] = useState(null);
  const beds = roomType.beds || [];
  const facilities = roomType.facilities || [];
  const available = roomType.availableRooms ?? roomType.totalInventory ?? 0;
  const predictedPrice = prediction?.predictedPrice;
  const change = prediction?.percentageChange;
  const trend = prediction?.trend;
  const reasons = prediction?.reasons || [];
  const color = trendColor(trend);
  const { checkIn } = useSelector(selectSearchCriteria);
  return (
    <Box sx={roomTypeCardStyles.card}>
      <Box sx={roomTypeCardStyles.headerRow}>
        <Typography variant="h6" sx={roomTypeCardStyles.name}>
          {roomType.name}
        </Typography>
        <Chip
          size="small"
          label={`${available} left`}
          color={available > 0 ? "success" : "default"}
          variant="outlined"
        />
      </Box>

      <Box sx={roomTypeCardStyles.metaRow}>
        {beds.map((bed, i) => {
          const BedIcon = getBedIcon(bed.bedType);
          return (
            <Box key={bed._id || i} sx={roomTypeCardStyles.metaItem}>
              <BedIcon size={20} />
              <Typography sx={roomTypeCardStyles.metaText}>
                {bed.count} {bed.bedType}
                {bed.count > 1 ? "s" : ""}
              </Typography>
            </Box>
          );
        })}
        <Box sx={roomTypeCardStyles.metaItem}>
          <MdPeople size={20} />
          <Typography sx={roomTypeCardStyles.metaText}>
            Up to {roomType.maxGuests} guests
          </Typography>
        </Box>
      </Box>

      {facilities.length > 0 ? (
        <Box sx={roomTypeCardStyles.facilities}>
          {facilities.map((facility, i) => {
            const Icon = getFacilityIcon(facility);
            return (
              <Box
                key={facility.slug || facility.name || i}
                sx={roomTypeCardStyles.facilityChip}
              >
                <Icon size={16} />
                <Typography sx={roomTypeCardStyles.facilityName}>
                  {facility.name}
                </Typography>
              </Box>
            );
          })}
        </Box>
      ) : null}

      <Box sx={roomTypeCardStyles.footer}>
        <Box sx={roomTypeCardStyles.priceBlock}>
          <Box sx={roomTypeCardStyles.priceLine}>
            <Typography component="span" sx={roomTypeCardStyles.price}>
              ${roomType.basePrice}
            </Typography>
            <Typography component="span" sx={roomTypeCardStyles.priceNight}>
              / night
            </Typography>
          </Box>

          {predictedPrice != null ? (
            <>
              <Box
                sx={roomTypeCardStyles.prediction(color)}
                onMouseEnter={(event) => setReasonsAnchor(event.currentTarget)}
                onMouseLeave={() => setReasonsAnchor(null)}
              >
                {trendIcon(trend)}
                <Typography component="span" sx={roomTypeCardStyles.predText}>
                  AI forecast: ${predictedPrice}
                  {change != null
                    ? ` (${change > 0 ? "+" : ""}${change}%) on ${formatDate(new Date(checkIn))}`
                    : ""}
                </Typography>
                <MdInfoOutline size={14} />
              </Box>

              <Popover
                open={Boolean(reasonsAnchor)}
                anchorEl={reasonsAnchor}
                onClose={() => setReasonsAnchor(null)}
                anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                transformOrigin={{ vertical: "top", horizontal: "left" }}
                slotProps={{ paper: { sx: roomTypeCardStyles.reasonsPopover } }}
                sx={{ pointerEvents: "none" }}
                disableRestoreFocus
              >
                <Box sx={roomTypeCardStyles.reasonsHeader(color)}>
                  {trendIcon(trend)}
                  <Typography sx={roomTypeCardStyles.reasonsTitle}>
                    Why ${predictedPrice} on {formatDate(new Date(checkIn))}?
                  </Typography>
                </Box>
                <Box sx={roomTypeCardStyles.reasonsBody}>
                  {reasons.length ? (
                    reasons.map((reason, i) => (
                      <Box key={i} sx={roomTypeCardStyles.reasonItem}>
                        <Box
                          component="span"
                          sx={roomTypeCardStyles.reasonDot(color)}
                        />
                        <Typography sx={roomTypeCardStyles.reasonText}>
                          {reason}
                        </Typography>
                      </Box>
                    ))
                  ) : (
                    <Typography sx={roomTypeCardStyles.reasonText}>
                      AI-generated price forecast for your selected dates.
                    </Typography>
                  )}
                </Box>
              </Popover>
            </>
          ) : null}
        </Box>

        <Button
          variant="contained"
          color="primary"
          disabled={available <= 0}
          onClick={() => {onBook(roomType)}}
          sx={roomTypeCardStyles.bookBtn}
        >
          {available > 0 ? "Book now" : "Sold out"}
        </Button>
      </Box>
    </Box>
  );
};

export default RoomTypeCard;
