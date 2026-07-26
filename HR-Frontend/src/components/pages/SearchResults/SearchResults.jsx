import { useEffect, useMemo } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Box, Container, Typography } from "@mui/material";
import { MdSearchOff } from "react-icons/md";
import {
  selectSearchResults,
  selectSearchCount,
  selectHasSearched,
  selectHotelError,
  selectHotelLoading,
} from "@/features/HotelSlice";
import {
  getMyFavorites,
  addFavorite,
  deleteFavorite,
  selectFavorites,
} from "@/features/FavoriteSlice";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { useSnackbar } from "@/hooks/useSnackbar";
import SearchBar from "@/components/features/hotels/SearchBar/SearchBar";
import HotelCarousel from "@/components/features/hotels/HotelCarousel/HotelCarousel";
import { searchResultsStyles } from "@/components/pages/SearchResults/SearchResults.styles";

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

const SearchResults = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const results = useSelector(selectSearchResults);
  const count = useSelector(selectSearchCount);
  const hasSearched = useSelector(selectHasSearched);
  const error = useSelector(selectHotelError);
  const isSearching = useSelector(selectHotelLoading("hotels/searchHotels"));
  const { isAuthenticated, requireAuth } = useAuthGuard();
  const favorites = useSelector(selectFavorites);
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

  const grouped = useMemo(() => groupByCountry(results), [results]);
  const showSkeletons = isSearching && results.length === 0;
  const showEmpty = hasSearched && !isSearching && results.length === 0;

  return (
    <Container maxWidth="lg" sx={searchResultsStyles.page}>
      <Box sx={searchResultsStyles.searchWrap}>
        <SearchBar />
      </Box>

      {!showEmpty && !showSkeletons && count > 0 ? (
        <Typography variant="body1" sx={searchResultsStyles.summary}>
          {count} {count > 1 ? "hotels" : "hotel"} available for your stay
        </Typography>
      ) : null}

      {showSkeletons ? (
        <HotelCarousel country="Searching" hotels={[]} loading />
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

      {showEmpty ? (
        <Box sx={searchResultsStyles.empty}>
          <MdSearchOff size={56} />
          <Typography variant="h6" sx={searchResultsStyles.emptyTitle}>
            No hotels match your search
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your destination, dates, or number of guests
          </Typography>
        </Box>
      ) : null}

      {!hasSearched && !isSearching ? (
        <Box sx={searchResultsStyles.empty}>
          <Typography variant="body1" color="text.secondary">
            Start by searching for a destination above
          </Typography>
        </Box>
      ) : null}
    </Container>
  );
};

export default SearchResults;
