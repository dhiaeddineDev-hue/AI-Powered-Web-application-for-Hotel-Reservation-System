import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Container, Typography } from "@mui/material";
import {
  getAllHotels,
  selectAllHotels,
  selectHotelError,
  selectHotelLoading,
} from "@/features/HotelSlice";
import {
  getMyFavorites,
  addFavorite,
  deleteFavorite,
  selectFavorites,
} from "@/features/FavoriteSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import SearchBar from "@/components/features/hotels/SearchBar/SearchBar";
import HotelCarousel from "@/components/features/hotels/HotelCarousel/HotelCarousel";
import { homeStyles } from "@/components/pages/Home/Home.styles";

const groupByCountry = (hotels) => {
  const groups = {};
  for (const hotel of hotels) {
    const country = hotel.country || "Other";
    if (!groups[country]) groups[country] = [];
    groups[country].push(hotel);
  }
  return Object.entries(groups).map(([country, list]) => ({
    country,
    hotels: list,
  }));
};

const Home = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const { isAuthenticated, requireAuth } = useAuthGuard();
  const hotels = useSelector(selectAllHotels);
  const error = useSelector(selectHotelError);
  const isLoading = useSelector(selectHotelLoading("hotels/getAllHotels"));
  const favorites = useSelector(selectFavorites);

  useEffect(() => {
    dispatch(getAllHotels());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) dispatch(getMyFavorites());
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  const favoriteIds = useMemo(
    () => favorites.map((f) => f.hotel?._id || f.hotel),
    [favorites],
  );

  const handleToggleFavorite = (hotel) => {
    requireAuth(() => {
      if (favoriteIds.includes(hotel._id)) {
        dispatch(deleteFavorite(hotel._id));
      } else {
        dispatch(addFavorite(hotel._id));
      }
    });
  };

  const grouped = useMemo(() => groupByCountry(hotels), [hotels]);
  const showSkeletons = isLoading && hotels.length === 0;

  return (
    <Box>
      <Box sx={homeStyles.hero}>
        <Container maxWidth="lg">
          <Box sx={homeStyles.heroInner}>
            <Typography variant="h3" sx={homeStyles.heroTitle}>
              Find your next stay
            </Typography>
            <Typography variant="h6" sx={homeStyles.heroSubtitle}>
              Smart prices, real reviews, across North Africa and the Middle
              East
            </Typography>
          </Box>
          <Box sx={homeStyles.searchWrap}>
            <SearchBar />
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={homeStyles.body}>
        {showSkeletons ? (
          <>
            <HotelCarousel country="Loading hotels" hotels={[]} loading />
            <HotelCarousel country="" hotels={[]} loading />
          </>
        ) : (
          grouped.map((group) => (
            <HotelCarousel
              key={group.country}
              country={group.country}
              hotels={group.hotels}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
            />
          ))
        )}

        {!showSkeletons && grouped.length === 0 ? (
          <Box sx={homeStyles.empty}>
            <Typography variant="h6" color="text.secondary">
              No hotels available right now
            </Typography>
          </Box>
        ) : null}
      </Container>
    </Box>
  );
};

export default Home;
