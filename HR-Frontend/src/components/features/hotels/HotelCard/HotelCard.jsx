import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Box,
  Typography,
  IconButton,
  Chip,
  Rating,
  Tooltip,
} from "@mui/material";
import {
  MdChevronLeft,
  MdChevronRight,
  MdStar,
  MdLocationOn,
  MdFavorite,
  MdFavoriteBorder,
} from "react-icons/md";
import { getRatingLabel, getRatingColor } from "@/utils/ratingLabel";
import { buildImageUrl } from "@/utils/imageUrl";
import { hotelCardStyles } from "@/components/features/hotels/HotelCard/HotelCard.styles";
import {
  CarouselTrack,
  CarouselSlide,
  RatingBadge,
} from "@/components/features/hotels/HotelCard/HotelCard.styled";

const resolveImages = (hotel) => {
  const imgs = hotel.images || [];
  if (Array.isArray(imgs) && imgs.length > 0) return imgs;
  return [];
};

const HotelCard = ({ hotel, isFavorite = false, onToggleFavorite }) => {
  const navigate = useNavigate();
  const images = resolveImages(hotel);
  const [index, setIndex] = useState(0);

  const review = hotel.review || {};
  const numReviews = review.numReviews || 0;
  const avgCategories = review.avgCategoriesRating || 0;
  const avgStar = review.avgStarRating || 0;
  const ratingLabel = getRatingLabel(avgCategories);
  const ratingColor = getRatingColor(avgCategories);

  const minPrice = hotel.minPrice ?? null;
  const city = hotel.city || "";
  const address = hotel.address || "";
  const locationLine = [address, city].filter(Boolean).join(", ");

  const prev = (event) => {
    event.stopPropagation();
    setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  };

  const next = (event) => {
    event.stopPropagation();
    setIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  };

  const handleFavorite = (event) => {
    event.stopPropagation();
    if (onToggleFavorite) onToggleFavorite(hotel);
  };

  const goToDetails = () => navigate(`/hotels/${hotel._id}`);

  return (
    <Card sx={hotelCardStyles.card} onClick={goToDetails}>
      <Box sx={hotelCardStyles.carousel}>
        <CarouselTrack style={{ transform: `translateX(-${index * 100}%)` }}>
          {images.length > 0 ? (
            images.map((img, i) => (
              <CarouselSlide key={i}>
                <Box
                  component="img"
                  src={buildImageUrl(img)}
                  alt={hotel.name}
                  loading="lazy"
                  sx={hotelCardStyles.image}
                />
              </CarouselSlide>
            ))
          ) : (
            <CarouselSlide>
              <Box sx={hotelCardStyles.noImage}>No image</Box>
            </CarouselSlide>
          )}
        </CarouselTrack>

        <Tooltip
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <IconButton
            size="small"
            onClick={handleFavorite}
            className="hotel-fav-btn"
            sx={hotelCardStyles.favBtn}
          >
            {isFavorite ? <MdFavorite color="#D9534F" /> : <MdFavoriteBorder />}
          </IconButton>
        </Tooltip>

        {images.length > 1 ? (
          <>
            <IconButton
              size="small"
              onClick={prev}
              className="hotel-nav-btn"
              sx={{ ...hotelCardStyles.navBtn, ...hotelCardStyles.navLeft }}
            >
              <MdChevronLeft />
            </IconButton>
            <IconButton
              size="small"
              onClick={next}
              className="hotel-nav-btn"
              sx={{ ...hotelCardStyles.navBtn, ...hotelCardStyles.navRight }}
            >
              <MdChevronRight />
            </IconButton>
            <Box sx={hotelCardStyles.dots}>
              {images.map((_, i) => (
                <Box
                  key={i}
                  sx={{
                    ...hotelCardStyles.dot,
                    ...(i === index ? hotelCardStyles.dotActive : {}),
                  }}
                />
              ))}
            </Box>
          </>
        ) : null}
      </Box>

      <CardContent sx={hotelCardStyles.content}>
        <Typography variant="h6" sx={hotelCardStyles.name}>
          {hotel.name}
        </Typography>

        <Box sx={hotelCardStyles.location}>
          <MdLocationOn size={16} />
          <Typography variant="body2" sx={hotelCardStyles.locationText}>
            {locationLine}
          </Typography>
        </Box>

        <Box sx={hotelCardStyles.ratingRow}>
          {numReviews > 0 ? (
            <>
              <RatingBadge style={{ backgroundColor: ratingColor }}>
                {avgCategories.toFixed(1)}
              </RatingBadge>
              <Box sx={hotelCardStyles.ratingText}>
                <Typography sx={hotelCardStyles.ratingLabel}>
                  {ratingLabel}
                </Typography>
                <Typography sx={hotelCardStyles.reviewCount}>
                  {numReviews} review{numReviews > 1 ? "s" : ""}
                </Typography>
              </Box>
            </>
          ) : (
            <Chip label="No reviews yet" size="small" variant="outlined" />
          )}

          {avgStar ? (
            <Tooltip
              title={
                <Box sx={hotelCardStyles.tooltipInner}>
                  <MdStar color="#C9A24B" />
                  {avgStar.toFixed(1)}
                </Box>
              }
              arrow
            >
              <Box sx={hotelCardStyles.stars}>
                <Rating
                  value={Number(avgStar)}
                  precision={0.5}
                  readOnly
                  size="small"
                  icon={<MdStar />}
                  emptyIcon={<MdStar style={{ opacity: 0.25 }} />}
                />
              </Box>
            </Tooltip>
          ) : null}
        </Box>

        <Box sx={hotelCardStyles.priceRow}>
          {minPrice != null ? (
            <>
              <Typography component="span" sx={hotelCardStyles.priceFrom}>
                from
              </Typography>
              <Typography component="span" sx={hotelCardStyles.price}>
                ${minPrice}
              </Typography>
              <Typography component="span" sx={hotelCardStyles.priceNight}>
                / night
              </Typography>
            </>
          ) : (
            <Typography sx={hotelCardStyles.priceFrom}>
              Price unavailable
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default HotelCard;
