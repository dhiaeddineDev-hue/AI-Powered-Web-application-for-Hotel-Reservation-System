import { useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  Divider,
  Popover,
  LinearProgress,
  Button,
  Rating,
  Tooltip,
} from "@mui/material";
import {
  MdStar,
  MdMeetingRoom,
  MdCalendarMonth,
  MdPerson,
} from "react-icons/md";
import { BiChild } from "react-icons/bi";
import { buildImageUrl } from "@/utils/imageUrl";
import { getRatingColor } from "@/utils/ratingLabel";
import SentimentBadge from "@/components/features/hotels/SentimentBadge/SentimentBadge";
import { reviewsListStyles } from "@/components/features/hotels/ReviewsList/ReviewsList.styles";
import { FaSliders } from "react-icons/fa6";

const SUB_RATINGS = [
  { key: "staffRating", label: "Staff" },
  { key: "facilitiesRating", label: "Facilities" },
  { key: "cleanlinessRating", label: "Cleanliness" },
  { key: "comfortRating", label: "Comfort" },
  { key: "valueForManyRating", label: "Value for money" },
  { key: "locationRating", label: "Location" },
];

const PAGE_SIZE = 5;

const resolveGuest = (review) => {
  const user = review.guest?.user || {};
  const name = user.username || "Guest";
  const image = user.profileImage ? buildImageUrl(user.profileImage) : "";
  const location = [review.guest?.city, review.guest?.country]
    .filter(Boolean)
    .join(", ");
  return { name, image, location, initial: name.charAt(0).toUpperCase() };
};

const formatDate = (value) => {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const GuestRatingsBadge = ({ review }) => {
  const [anchor, setAnchor] = useState(null);
  const overall = review.categoriesRating || 0;
  const color = getRatingColor(overall);

  return (
    <>
      <Box
        sx={reviewsListStyles.categoriesBadge(color)}
        onMouseEnter={(event) => setAnchor(event.currentTarget)}
        onMouseLeave={() => setAnchor(null)}
      >
        <FaSliders size={15} />
        <Typography component="span" sx={reviewsListStyles.categoriesScore}>
          {overall.toFixed(1)}
        </Typography>
      </Box>

      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        slotProps={{ paper: { sx: reviewsListStyles.ratingsPopover } }}
        sx={{ pointerEvents: "none" }}
        disableRestoreFocus
      >
        <Typography sx={reviewsListStyles.popoverTitle}>
          Rating breakdown
        </Typography>
        {SUB_RATINGS.map(({ key, label }) => {
          const value = review[key] || 0;
          return (
            <Box key={key} sx={reviewsListStyles.popoverRow}>
              <Box sx={reviewsListStyles.popoverRowHeader}>
                <Typography
                  component="span"
                  sx={reviewsListStyles.popoverLabel}
                >
                  {label}
                </Typography>
                <Typography
                  component="span"
                  sx={reviewsListStyles.popoverScore}
                >
                  {value.toFixed(1)}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, (value / 10) * 100)}
                sx={reviewsListStyles.popoverBar(getRatingColor(value))}
              />
            </Box>
          );
        })}
      </Popover>
    </>
  );
};

const ReviewsList = ({ reviews = [] }) => {
  const [visible, setVisible] = useState(PAGE_SIZE);

  if (!reviews || reviews.length === 0) {
    return (
      <Typography color="text.secondary" sx={reviewsListStyles.empty}>
        No guest comments yet
      </Typography>
    );
  }

  const shown = reviews.slice(0, visible);
  const hasMore = visible < reviews.length;

  return (
    <Box sx={reviewsListStyles.list}>
      <Typography variant="h6" sx={reviewsListStyles.heading}>
        What guests are saying
      </Typography>

      {shown.map((review) => {
        const guest = resolveGuest(review);
        const reservation = review.reservation || {};
        return (
          <Box key={review._id} sx={reviewsListStyles.card}>
            <Box sx={reviewsListStyles.header}>
              <Avatar src={guest.image} sx={reviewsListStyles.avatar}>
                {guest.initial}
              </Avatar>
              <Box sx={reviewsListStyles.headerText}>
                <Typography sx={reviewsListStyles.guestName}>
                  {guest.name}
                </Typography>
                {guest.location ? (
                  <Typography sx={reviewsListStyles.guestLocation}>
                    {guest.location}
                  </Typography>
                ) : null}
              </Box>
              <Box sx={reviewsListStyles.headerRight}>
                <Box sx={reviewsListStyles.ratingsContent}>
                  <Tooltip
                    title={
                      <Box sx={reviewsListStyles.tooltipInner}>
                        <MdStar color="#C9A24B" />
                        {review.starRating.toFixed(1)}
                      </Box>
                    }
                    arrow
                  >
                    <Box sx={reviewsListStyles.starRow}>
                      <Rating
                        value={review.starRating || 0}
                        max={5}
                        precision={0.5}
                        readOnly
                        size="small"
                        icon={<MdStar />}
                        emptyIcon={<MdStar style={{ opacity: 0.3 }} />}
                        sx={reviewsListStyles.stars}
                      />
                    </Box>
                  </Tooltip>
                  <GuestRatingsBadge review={review} />
                </Box>

                <Typography sx={reviewsListStyles.date}>
                  {formatDate(review.createdAt)}
                </Typography>
              </Box>
            </Box>

            {reservation.roomType || reservation.checkInDate ? (
              <Box sx={reviewsListStyles.reservationRow}>
                {reservation.roomType?.name ? (
                  <Box sx={reviewsListStyles.reservationItem}>
                    <MdMeetingRoom size={16} />
                    <Typography sx={reviewsListStyles.reservationText}>
                      {reservation.roomType.name}
                    </Typography>
                  </Box>
                ) : null}
                {reservation.checkInDate ? (
                  <Box sx={reviewsListStyles.reservationItem}>
                    <MdCalendarMonth size={16} />
                    <Typography sx={reviewsListStyles.reservationText}>
                      {formatDate(reservation.checkInDate)} —{" "}
                      {formatDate(reservation.checkOutDate)}
                    </Typography>
                  </Box>
                ) : null}
                <Box sx={reviewsListStyles.reservationItem}>
                  <MdPerson size={16} />
                  <Typography sx={reviewsListStyles.reservationText}>
                    {reservation.adults || 0} adult
                    {reservation.adults !== 1 ? "s" : ""}
                  </Typography>
                </Box>
                {reservation.children ? (
                  <Box sx={reviewsListStyles.reservationItem}>
                    <BiChild size={16} />
                    <Typography sx={reviewsListStyles.reservationText}>
                      {reservation.children} child
                      {reservation.children !== 1 ? "ren" : ""}
                    </Typography>
                  </Box>
                ) : null}
              </Box>
            ) : null}

            {review.sentimentAnalyse ? (
              <Box sx={reviewsListStyles.sentimentRow}>
                <SentimentBadge sentiment={review.sentimentAnalyse} />
              </Box>
            ) : null}

            <Typography sx={reviewsListStyles.comment}>
              {review.comment}
            </Typography>

            <Divider sx={reviewsListStyles.divider} />
          </Box>
        );
      })}

      {hasMore ? (
        <Box sx={reviewsListStyles.moreWrap}>
          <Button
            variant="outlined"
            color="primary"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Show more reviews
          </Button>
        </Box>
      ) : null}
    </Box>
  );
};

export default ReviewsList;
