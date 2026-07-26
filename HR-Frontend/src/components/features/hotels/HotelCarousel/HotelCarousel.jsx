import { useRef, useState, useEffect } from "react";
import { Box, Typography, IconButton } from "@mui/material";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";
import HotelCard from "@/components/features/hotels/HotelCard/HotelCard";
import HotelCardSkeleton from "@/components/features/hotels/HotelCard/HotelCardSkeleton";
import { hotelCarouselStyles } from "@/components/features/hotels/HotelCarousel/HotelCarousel.styles";

const CARD_STEP = 324;

const HotelCarousel = ({
  country,
  hotels,
  loading = false,
  skeletonCount = 4,
  favoriteIds = [],
  onToggleFavorite,
}) => {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateArrows = () => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateArrows();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);
    return () => {
      el.removeEventListener("scroll", updateArrows);
      window.removeEventListener("resize", updateArrows);
    };
  }, [hotels, loading]);

  const scrollByCards = (dir) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * CARD_STEP * 2, behavior: "smooth" });
  };

  return (
    <Box sx={hotelCarouselStyles.section}>
      <Box sx={hotelCarouselStyles.header}>
        <Typography variant="h6" sx={hotelCarouselStyles.country}>
          {country}
        </Typography>
      </Box>

      <Box sx={hotelCarouselStyles.viewport}>
        {!loading && hotels.length > 0 && canPrev ? (
          <IconButton
            onClick={() => scrollByCards(-1)}
            sx={{
              ...hotelCarouselStyles.arrowBtn,
              ...hotelCarouselStyles.arrowLeft,
            }}
          >
            <MdChevronLeft size={24} />
          </IconButton>
        ) : null}

        <Box ref={trackRef} sx={hotelCarouselStyles.track}>
          {loading
            ? Array.from({ length: skeletonCount }).map((_, i) => (
                <HotelCardSkeleton key={i} />
              ))
            : hotels.map((hotel) => (
                <HotelCard
                  key={hotel._id}
                  hotel={hotel}
                  isFavorite={favoriteIds.includes(hotel._id)}
                  onToggleFavorite={onToggleFavorite}
                />
              ))}
        </Box>

        {!loading && hotels.length > 0 && canNext ? (
          <IconButton
            onClick={() => scrollByCards(1)}
            sx={{
              ...hotelCarouselStyles.arrowBtn,
              ...hotelCarouselStyles.arrowRight,
            }}
          >
            <MdChevronRight size={24} />
          </IconButton>
        ) : null}
      </Box>
    </Box>
  );
};

export default HotelCarousel;
