import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Container, Typography, Skeleton } from "@mui/material";
import { MdFavoriteBorder } from "react-icons/md";
import {
  getMyFavorites,
  deleteFavorite,
  selectFavorites,
  selectFavoriteError,
  selectFavoriteLoading,
} from "@/features/FavoriteSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import HotelCard from "@/components/features/hotels/HotelCard/HotelCard";
import HotelCardSkeleton from "@/components/features/hotels/HotelCard/HotelCardSkeleton";
import { favoritesStyles } from "@/components/pages/Favorites/Favorites.styles";

const Favorites = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const favorites = useSelector(selectFavorites);
  const error = useSelector(selectFavoriteError);
  const isLoading = useSelector(
    selectFavoriteLoading("favorites/getMyFavorites"),
  );

  useEffect(() => {
    dispatch(getMyFavorites());
  }, [dispatch]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  const hotels = useMemo(
    () => favorites.map((f) => f.hotel).filter(Boolean),
    [favorites],
  );

  const handleToggleFavorite = (hotel) => {
    dispatch(deleteFavorite(hotel._id));
  };

  return (
    <Container maxWidth="lg" sx={favoritesStyles.page}>
      <Typography variant="h4" sx={favoritesStyles.title}>
        My favorites
      </Typography>

      {isLoading && hotels.length === 0 ? (
        <Box sx={favoritesStyles.grid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <HotelCardSkeleton key={i} />
          ))}
        </Box>
      ) : hotels.length === 0 ? (
        <Box sx={favoritesStyles.empty}>
          <MdFavoriteBorder size={52} />
          <Typography variant="h6" sx={favoritesStyles.emptyTitle}>
            No favorites yet
          </Typography>
          <Typography color="text.secondary">
            Tap the heart on any hotel to save it here for later.
          </Typography>
        </Box>
      ) : (
        <Box sx={favoritesStyles.grid}>
          {hotels.map((hotel) => (
            <HotelCard
              key={hotel._id}
              hotel={hotel}
              isFavorite
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </Box>
      )}
    </Container>
  );
};

export default Favorites;
