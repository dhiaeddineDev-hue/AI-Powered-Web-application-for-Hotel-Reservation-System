import {
  Box,
  Typography,
  LinearProgress,
  Tooltip,
  Rating,
} from "@mui/material";
import { getRatingLabel, getRatingColor } from "@/utils/ratingLabel";
import { hotelReviewsSummaryStyles } from "@/components/features/hotels/HotelReviewsSummary/HotelReviewsSummary.styles";
import { ScoreBadge } from "@/components/features/hotels/HotelReviewsSummary/HotelReviewsSummary.styled";
import { MdStar } from "react-icons/md";

const CATEGORY_FIELDS = [
  { key: "avgStaffRating", label: "Staff" },
  { key: "avgFacilitiesRating", label: "Facilities" },
  { key: "avgCleanlinessRating", label: "Cleanliness" },
  { key: "avgComfortRating", label: "Comfort" },
  { key: "avgValueForManyRating", label: "Value for money" },
  { key: "avgLocationRating", label: "Location" },
];

const HotelReviewsSummary = ({ review }) => {
  if (!review || !review.numReviews) {
    return (
      <Box sx={hotelReviewsSummaryStyles.empty}>
        <Typography variant="h6" sx={hotelReviewsSummaryStyles.emptyTitle}>
          Guest reviews
        </Typography>
        <Typography color="text.secondary">
          No reviews yet for this hotel
        </Typography>
      </Box>
    );
  }

  const overall = review.avgCategoriesRating || 0;
  const overallColor = getRatingColor(overall);
  const overallLabel = getRatingLabel(overall);
  const avgStar = review.avgStarRating || 0;

  return (
    <Box sx={hotelReviewsSummaryStyles.section}>
      <Box sx={hotelReviewsSummaryStyles.starRatingConetent}>
        <Tooltip
          title={
            <Box sx={hotelReviewsSummaryStyles.tooltipInner}>
              <MdStar color="#C9A24B" />
              {avgStar.toFixed(1)}
            </Box>
          }
          arrow
        >
          <Box sx={hotelReviewsSummaryStyles.stars}>
            <Rating
              value={Number(avgStar)}
              precision={0.5}
              readOnly
              size="large"
              icon={<MdStar color="#C9A24B" />}
              emptyIcon={<MdStar style={{ opacity: 0.25 }} />}
            />
          </Box>
        </Tooltip>
      </Box>
      <Box sx={hotelReviewsSummaryStyles.overallRow}>
        <ScoreBadge style={{ backgroundColor: overallColor }}>
          {overall.toFixed(1)}
        </ScoreBadge>
        <Box>
          <Typography sx={hotelReviewsSummaryStyles.overallLabel}>
            {overallLabel}
          </Typography>
          <Typography sx={hotelReviewsSummaryStyles.reviewCount}>
            {review.numReviews} review{review.numReviews > 1 ? "s" : ""}
          </Typography>
        </Box>
      </Box>

      <Typography sx={hotelReviewsSummaryStyles.categoriesTitle}>
        Categories
      </Typography>
      <Box sx={hotelReviewsSummaryStyles.categoriesGrid}>
        {CATEGORY_FIELDS.map(({ key, label }) => {
          const value = review[key] || 0;
          return (
            <Box key={key} sx={hotelReviewsSummaryStyles.categoryItem}>
              <Box sx={hotelReviewsSummaryStyles.categoryHeader}>
                <Typography sx={hotelReviewsSummaryStyles.categoryLabel}>
                  {label}
                </Typography>
                <Typography sx={hotelReviewsSummaryStyles.categoryValue}>
                  {value.toFixed(1)}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, (value / 10) * 100)}
                sx={hotelReviewsSummaryStyles.bar(getRatingColor(value))}
              />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default HotelReviewsSummary;
