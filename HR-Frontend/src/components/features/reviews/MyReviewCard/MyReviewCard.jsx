import { useState } from "react";
import {
  Box,
  Typography,
  Divider,
  Button,
  Popover,
  LinearProgress,
  Rating,
  Tooltip,
} from "@mui/material";
import {
  MdLocationOn,
  MdStar,
  MdEdit,
  MdDelete,
  MdMeetingRoom,
} from "react-icons/md";
import { getBedIcon } from "@/utils/bedIcons";
import { FaSliders } from "react-icons/fa6";
import { buildImageUrl } from "@/utils/imageUrl";
import { getRatingColor } from "@/utils/ratingLabel";
import { formatDate } from "@/utils/bookingCalc";
import SentimentBadge from "@/components/features/hotels/SentimentBadge/SentimentBadge";
import { myReviewCardStyles } from "@/components/features/reviews/MyReviewCard/MyReviewCard.styles";

const SUB_RATINGS = [
  { key: "staffRating", label: "Staff" },
  { key: "facilitiesRating", label: "Facilities" },
  { key: "cleanlinessRating", label: "Cleanliness" },
  { key: "comfortRating", label: "Comfort" },
  { key: "valueForManyRating", label: "Value for money" },
  { key: "locationRating", label: "Location" },
];

const RatingsBadge = ({ review }) => {
  const [anchor, setAnchor] = useState(null);
  const overall = review.categoriesRating || 0;
  const color = getRatingColor(overall);

  return (
    <>
      <Box
        sx={myReviewCardStyles.categoriesBadge(color)}
        onMouseEnter={(event) => setAnchor(event.currentTarget)}
        onMouseLeave={() => setAnchor(null)}
      >
        <FaSliders size={15} />
        <Typography component="span" sx={myReviewCardStyles.categoriesScore}>
          {overall.toFixed(1)}
        </Typography>
      </Box>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        slotProps={{ paper: { sx: myReviewCardStyles.popover } }}
        sx={{ pointerEvents: "none" }}
        disableRestoreFocus
      >
        <Typography sx={myReviewCardStyles.popoverTitle}>
          Rating breakdown
        </Typography>
        {SUB_RATINGS.map(({ key, label }) => {
          const value = review[key] || 0;
          return (
            <Box key={key} sx={myReviewCardStyles.popoverRow}>
              <Box sx={myReviewCardStyles.popoverRowHeader}>
                <Typography
                  component="span"
                  sx={myReviewCardStyles.popoverLabel}
                >
                  {label}
                </Typography>
                <Typography
                  component="span"
                  sx={myReviewCardStyles.popoverScore}
                >
                  {value.toFixed(1)}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, (value / 10) * 100)}
                sx={myReviewCardStyles.popoverBar(getRatingColor(value))}
              />
            </Box>
          );
        })}
      </Popover>
    </>
  );
};

const MyReviewCard = ({ review, onEdit, onDelete }) => {
  const hotel = review.hotel || {};
  const roomType = review.reservation?.roomType || {};
  const beds = roomType.beds || [];
  const firstImage = hotel.images?.[0];
  const location = [hotel.address, hotel.city, hotel.country]
    .filter(Boolean)
    .join(", ");

  return (
    <Box sx={myReviewCardStyles.card}>
      <Box sx={myReviewCardStyles.hotelRow}>
        <Box sx={myReviewCardStyles.imageWrap}>
          {firstImage ? (
            <Box
              component="img"
              src={buildImageUrl(firstImage)}
              alt={hotel.name}
              sx={myReviewCardStyles.image}
            />
          ) : (
            <Box sx={myReviewCardStyles.noImage}>No image</Box>
          )}
        </Box>
        <Box sx={myReviewCardStyles.hotelInfo}>
          <Typography sx={myReviewCardStyles.hotelName}>
            {hotel.name}
          </Typography>
          <Box sx={myReviewCardStyles.location}>
            <MdLocationOn size={15} />
            <Typography sx={myReviewCardStyles.locationText}>
              {location}
            </Typography>
          </Box>
          {roomType.name ? (
            <Box sx={myReviewCardStyles.roomRow}>
              <Box sx={myReviewCardStyles.roomNameRow}>
                <MdMeetingRoom size={16} />
                <Typography sx={myReviewCardStyles.roomName}>
                  {roomType.name}
                </Typography>
              </Box>
              <Box sx={myReviewCardStyles.beds}>
                {beds.map((bed, i) => {
                  const BedIcon = getBedIcon(bed.bedType);
                  return (
                    <Box key={bed._id || i} sx={myReviewCardStyles.bedItem}>
                      <BedIcon size={15} />
                      <Typography sx={myReviewCardStyles.bedText}>
                        {bed.count} {bed.bedType}
                        {bed.count > 1 ? "s" : ""}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </Box>
          ) : null}
        </Box>
      </Box>

      <Divider sx={myReviewCardStyles.divider} />

      <Box sx={myReviewCardStyles.reviewHeader}>
        <Box sx={myReviewCardStyles.reviewBadges}>
          {review.sentimentAnalyse ? (
            <SentimentBadge sentiment={review.sentimentAnalyse} />
          ) : null}
          <Box sx={myReviewCardStyles.headerRight}>
            <Box sx={myReviewCardStyles.ratingsContent}>
              <Tooltip
                title={
                  <Box sx={myReviewCardStyles.tooltipInner}>
                    <MdStar color="#C9A24B" />
                    {review.starRating.toFixed(1)}
                  </Box>
                }
                arrow
              >
                <Box sx={myReviewCardStyles.starRow}>
                  <Rating
                    value={review.starRating || 0}
                    max={5}
                    precision={0.5}
                    readOnly
                    size="small"
                    icon={<MdStar />}
                    emptyIcon={<MdStar style={{ opacity: 0.3 }} />}
                    sx={myReviewCardStyles.stars}
                  />
                </Box>
              </Tooltip>
              <RatingsBadge review={review} />
            </Box>

            <Typography sx={myReviewCardStyles.date}>
              {formatDate(review.createdAt)}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Typography sx={myReviewCardStyles.comment}>{review.comment}</Typography>

      <Box sx={myReviewCardStyles.actions}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<MdDelete />}
          onClick={() => onDelete(review)}
          size="small"
        >
          Delete
        </Button>
        <Button
          variant="outlined"
          color="primary"
          startIcon={<MdEdit />}
          onClick={() => onEdit(review)}
          size="small"
        >
          Edit review
        </Button>
      </Box>
    </Box>
  );
};

export default MyReviewCard;
