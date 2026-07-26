import { useState } from "react";
import {
  Box,
  Typography,
  Chip,
  Button,
  Divider,
  Popover,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  MdEdit,
  MdDelete,
  MdPeople,
  MdTrendingUp,
  MdTrendingDown,
  MdTrendingFlat,
  MdCheck,
  MdClose,
  MdInfoOutline,
  MdEvent,
  MdInsights,
} from "react-icons/md";
import { getBedIcon } from "@/utils/bedIcons";
import { getFacilityIcon } from "@/utils/facilityIcons";
import { formatDate } from "@/utils/bookingCalc";
import { ownerRoomTypeCardStyles } from "@/components/features/owner/OwnerRoomTypeCard/OwnerRoomTypeCard.styles";

const trendMeta = (trend) => {
  if (trend === "increase")
    return { icon: MdTrendingUp, color: "#D9534F", label: "Increase" };
  if (trend === "decrease")
    return { icon: MdTrendingDown, color: "#1A8754", label: "Decrease" };
  return { icon: MdTrendingFlat, color: "#C9A24B", label: "Stable" };
};

const OwnerRoomTypeCard = ({
  roomType,
  prediction,
  decision,
  isDeciding,
  onEdit,
  onDelete,
  onAcceptPrediction,
  onRejectPrediction,
}) => {
  const beds = roomType.beds || [];
  const facilities = roomType.facilities || [];
  const [reasonsAnchor, setReasonsAnchor] = useState(null);

  const meta = prediction ? trendMeta(prediction.trend) : null;
  const TrendIcon = meta?.icon;
  const reasons = prediction?.reasons || [];

  return (
    <Box sx={ownerRoomTypeCardStyles.card}>
      <Box sx={ownerRoomTypeCardStyles.header}>
        <Box sx={ownerRoomTypeCardStyles.headerMain}>
          <Typography sx={ownerRoomTypeCardStyles.name}>
            {roomType.name}
          </Typography>
          {roomType.category ? (
            <Chip
              label={roomType.category}
              size="small"
              sx={ownerRoomTypeCardStyles.categoryChip}
            />
          ) : null}
        </Box>
        <Box sx={ownerRoomTypeCardStyles.headerActions}>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<MdEdit />}
            onClick={() => onEdit(roomType)}
          >
            Edit
          </Button>
          <Tooltip title="Delete room type">
            <IconButton
              color="error"
              size="small"
              onClick={() => onDelete(roomType)}
            >
              <MdDelete />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      <Box sx={ownerRoomTypeCardStyles.metaRow}>
        <Box sx={ownerRoomTypeCardStyles.metaItem}>
          <MdPeople size={18} />
          <Typography sx={ownerRoomTypeCardStyles.metaText}>
            Max {roomType.maxGuests} guests
          </Typography>
        </Box>
        {beds.map((bed, i) => {
          const BedIcon = getBedIcon(bed.bedType);
          return (
            <Box key={bed._id || i} sx={ownerRoomTypeCardStyles.metaItem}>
              <BedIcon size={18} />
              <Typography sx={ownerRoomTypeCardStyles.metaText}>
                {bed.count} {bed.bedType}
                {bed.count > 1 ? "s" : ""}
              </Typography>
            </Box>
          );
        })}
        <Box sx={ownerRoomTypeCardStyles.metaItem}>
          <Typography sx={ownerRoomTypeCardStyles.inventoryText}>
            {roomType.totalInventory} rooms total
          </Typography>
        </Box>
      </Box>

      {facilities.length > 0 ? (
        <Box sx={ownerRoomTypeCardStyles.facilities}>
          {facilities.map((facility, i) => {
            const Icon = getFacilityIcon(facility);
            return (
              <Chip
                key={facility._id || facility.slug || i}
                icon={<Icon size={15} />}
                label={facility.name}
                size="small"
                variant="outlined"
                sx={ownerRoomTypeCardStyles.facilityChip}
              />
            );
          })}
        </Box>
      ) : null}

      <Box sx={ownerRoomTypeCardStyles.spacer} />

      <Divider sx={ownerRoomTypeCardStyles.divider} />

      <Box sx={ownerRoomTypeCardStyles.priceRow}>
        <Typography sx={ownerRoomTypeCardStyles.priceLabel}>
          Base price
        </Typography>
        <Typography sx={ownerRoomTypeCardStyles.priceValue}>
          ${roomType.basePrice}
          <Typography component="span" sx={ownerRoomTypeCardStyles.perNight}>
            {" "}
            / night
          </Typography>
        </Typography>
      </Box>

      <Box sx={ownerRoomTypeCardStyles.predictionSlot}>
        {prediction ? (
          <Box sx={ownerRoomTypeCardStyles.predictionPanel(meta.color)}>
            <Box sx={ownerRoomTypeCardStyles.predictionTop}>
              <Box sx={ownerRoomTypeCardStyles.predictionTitleRow}>
                <MdInsights size={16} />
                <Typography sx={ownerRoomTypeCardStyles.predictionLabel}>
                  Predicted price
                </Typography>
              </Box>
              {reasons.length > 0 ? (
                <Button
                  size="small"
                  color="inherit"
                  startIcon={<MdInfoOutline />}
                  onMouseEnter={(e) => setReasonsAnchor(e.currentTarget)}
                  onMouseLeave={() => setReasonsAnchor(null)}
                  sx={ownerRoomTypeCardStyles.reasonsBtn}
                >
                  Why?
                </Button>
              ) : null}
            </Box>

            <Box sx={ownerRoomTypeCardStyles.predictionValueRow}>
              <Typography sx={ownerRoomTypeCardStyles.predictionValue}>
                ${prediction.predictedPrice}
              </Typography>
              <Box sx={ownerRoomTypeCardStyles.trendChip(meta.color)}>
                <TrendIcon size={16} />
                <Typography sx={ownerRoomTypeCardStyles.trendText}>
                  {prediction.percentageChange > 0 ? "+" : ""}
                  {prediction.percentageChange}%
                </Typography>
              </Box>
            </Box>

            {prediction.predictionDate ? (
              <Box sx={ownerRoomTypeCardStyles.predictionDate}>
                <MdEvent size={15} />
                <Typography sx={ownerRoomTypeCardStyles.predictionDateText}>
                  Forecast for {formatDate(prediction.predictionDate)}
                </Typography>
              </Box>
            ) : null}

            {decision === "accepted" ? (
              <Box sx={ownerRoomTypeCardStyles.decisionBadge("#1A8754")}>
                <MdCheck size={18} />
                <Typography sx={ownerRoomTypeCardStyles.decisionText}>
                  Accepted — applied to base price
                </Typography>
              </Box>
            ) : decision === "rejected" ? (
              <Box sx={ownerRoomTypeCardStyles.decisionBadge("#D9534F")}>
                <MdClose size={18} />
                <Typography sx={ownerRoomTypeCardStyles.decisionText}>
                  Rejected — no change applied
                </Typography>
              </Box>
            ) : (
              <Box sx={ownerRoomTypeCardStyles.predictionActions}>
                <Button
                  variant="contained"
                  color="success"
                  size="small"
                  startIcon={<MdCheck />}
                  disabled={isDeciding}
                  onClick={() => onAcceptPrediction(prediction)}
                  sx={ownerRoomTypeCardStyles.acceptBtn}
                >
                  Accept
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<MdClose />}
                  disabled={isDeciding}
                  onClick={() => onRejectPrediction(prediction)}
                >
                  Reject
                </Button>
              </Box>
            )}

            <Popover
              open={Boolean(reasonsAnchor)}
              anchorEl={reasonsAnchor}
              onClose={() => setReasonsAnchor(null)}
              anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
              transformOrigin={{ vertical: "top", horizontal: "center" }}
              slotProps={{
                paper: { sx: ownerRoomTypeCardStyles.reasonsPopover },
              }}
              sx={{ pointerEvents: "none" }}
              disableRestoreFocus
            >
              <Typography sx={ownerRoomTypeCardStyles.reasonsTitle}>
                Why ${prediction.predictedPrice}?
              </Typography>
              {reasons.map((reason, i) => (
                <Box key={i} sx={ownerRoomTypeCardStyles.reasonRow}>
                  <Box sx={ownerRoomTypeCardStyles.reasonDot(meta.color)} />
                  <Typography sx={ownerRoomTypeCardStyles.reasonText}>
                    {reason}
                  </Typography>
                </Box>
              ))}
            </Popover>
          </Box>
        ) : (
          <Box sx={ownerRoomTypeCardStyles.predictionEmpty}>
            <MdInsights size={18} />
            <Typography sx={ownerRoomTypeCardStyles.predictionEmptyText}>
              Pick a date above to see a price forecast.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default OwnerRoomTypeCard;
