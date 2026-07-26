import { useEffect, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Container,
  Typography,
  Divider,
  Button,
  Skeleton,
  Alert,
  IconButton,
  Tooltip,
} from "@mui/material";
import {
  MdLocationOn,
  MdInfoOutline,
  MdEventAvailable,
  MdFavorite,
  MdFavoriteBorder,
} from "react-icons/md";
import {
  getHotel,
  selectSelectedHotel,
  selectHotelError,
  selectHotelLoading,
  selectSearchCriteria,
} from "@/features/HotelSlice";
import {
  getAvailableRoomTypes,
  selectAvailableRoomTypes,
  selectHasCheckedAvailability,
  selectRoomTypeLoading,
} from "@/features/RoomTypeSlice";
import { getHotelReviews, selectHotelReviews } from "@/features/ReviewSlice";
import {
  getPredictionsByDate,
  selectPredictions,
} from "@/features/PricePredictionSlice";
import {
  getMyFavorites,
  addFavorite,
  deleteFavorite,
  selectFavorites,
} from "@/features/FavoriteSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { getFacilityIcon } from "@/utils/facilityIcons";
import SearchBar from "@/components/features/hotels/SearchBar/SearchBar";
import HotelGallery from "@/components/features/hotels/HotelGallery/HotelGallery";
import HotelReviewsSummary from "@/components/features/hotels/HotelReviewsSummary/HotelReviewsSummary";
import ReviewsList from "@/components/features/hotels/ReviewsList/ReviewsList";
import RoomTypeCard from "@/components/features/hotels/RoomTypeCard/RoomTypeCard";
import { hotelDetailsStyles } from "@/components/pages/HotelDetails/HotelDetails.styles";

const HotelDetails = () => {
  const { hotelId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();
  const { isAuthenticated, requireAuth } = useAuthGuard();
  const favorites = useSelector(selectFavorites);

  const hotel = useSelector(selectSelectedHotel);
  const error = useSelector(selectHotelError);
  const isLoadingHotel = useSelector(selectHotelLoading("hotels/getHotel"));
  const criteria = useSelector(selectSearchCriteria);
  const availableRoomTypes = useSelector(selectAvailableRoomTypes);
  const hasCheckedAvailability = useSelector(selectHasCheckedAvailability);
  const isLoadingRooms = useSelector(
    selectRoomTypeLoading("roomTypes/getAvailableRoomTypes"),
  );
  const reviews = useSelector(selectHotelReviews);
  const predictions = useSelector(selectPredictions);

  useEffect(() => {
    dispatch(getHotel(hotelId));
    dispatch(getHotelReviews(hotelId));
  }, [dispatch, hotelId]);

  useEffect(() => {
    if (criteria?.checkIn && criteria?.checkOut) {
      const params = {
        checkInDate: criteria.checkIn.slice(0, 10),
        checkOutDate: criteria.checkOut.slice(0, 10),
        adults: criteria.adults,
        children: criteria.children,
        numberOfRooms: criteria.numberOfRooms,
      };
      dispatch(getAvailableRoomTypes({ hotelId, params }));
      dispatch(
        getPredictionsByDate({
          hotelId,
          checkInDate: criteria.checkIn.slice(0, 10),
        }),
      );
    }
  }, [dispatch, hotelId, criteria]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (isAuthenticated) dispatch(getMyFavorites());
  }, [isAuthenticated, dispatch]);

  const isFavorite = useMemo(
    () => favorites.some((f) => (f.hotel?._id || f.hotel) === hotelId),
    [favorites, hotelId],
  );

  const handleToggleFavorite = () => {
    requireAuth(() => {
      if (isFavorite) {
        dispatch(deleteFavorite(hotelId));
      } else {
        dispatch(addFavorite(hotelId));
      }
    });
  };

  const predictionByRoomName = useMemo(() => {
    const map = {};
    for (const pred of predictions) {
      const name = pred.roomType?.name;
      if (name) map[name] = pred;
    }
    return map;
  }, [predictions]);

  const handleBook = (roomType) => {
    requireAuth(
      () => isAuthenticated && navigate(`/booking/${hotelId}/${roomType._id}`),
    );
  };

  if (isLoadingHotel && !hotel) {
    return (
      <Container maxWidth="lg" sx={hotelDetailsStyles.page}>
        <Skeleton variant="rounded" height={412} sx={{ borderRadius: 3 }} />
        <Skeleton variant="text" width="40%" height={48} sx={{ mt: 3 }} />
        <Skeleton variant="text" width="60%" />
        <Skeleton
          variant="rounded"
          height={200}
          sx={{ mt: 3, borderRadius: 2 }}
        />
      </Container>
    );
  }

  if (!hotel) {
    return (
      <Container maxWidth="lg" sx={hotelDetailsStyles.page}>
        <Alert severity="info">Hotel not found.</Alert>
      </Container>
    );
  }

  const facilities = hotel.facilities || [];

  return (
    <Container maxWidth="lg" sx={hotelDetailsStyles.page}>
      <Box sx={hotelDetailsStyles.searchWrap}>
        <SearchBar />
      </Box>

      <HotelGallery images={hotel.images} hotelName={hotel.name} />

      <Box sx={hotelDetailsStyles.headerSection}>
        <Box sx={hotelDetailsStyles.headerMain}>
          <Typography variant="h4" sx={hotelDetailsStyles.name}>
            {hotel.name}
          </Typography>
          <Box sx={hotelDetailsStyles.location}>
            <MdLocationOn size={18} />
            <Typography>
              {[hotel.address, hotel.city, hotel.country]
                .filter(Boolean)
                .join(", ")}
            </Typography>
          </Box>
        </Box>
        <Tooltip
          title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
          <IconButton
            onClick={handleToggleFavorite}
            sx={hotelDetailsStyles.favoriteBtn}
          >
            {isFavorite ? (
              <MdFavorite color="#D9534F" size={26} />
            ) : (
              <MdFavoriteBorder size={26} />
            )}
          </IconButton>
        </Tooltip>
      </Box>

      <Divider sx={hotelDetailsStyles.divider} />

      <Box sx={hotelDetailsStyles.infoSection}>
        <Typography variant="h6" sx={hotelDetailsStyles.sectionTitle}>
          <MdInfoOutline /> About this hotel
        </Typography>
        <Typography sx={hotelDetailsStyles.description}>
          {hotel.description}
        </Typography>
      </Box>

      {facilities.length > 0 ? (
        <Box sx={hotelDetailsStyles.facilitiesSection}>
          <Typography variant="h6" sx={hotelDetailsStyles.sectionTitle}>
            Hotel facilities
          </Typography>
          <Box sx={hotelDetailsStyles.facilitiesGrid}>
            {facilities.map((facility, i) => {
              const Icon = getFacilityIcon(facility);
              return (
                <Box
                  key={facility.slug || facility.name || i}
                  sx={hotelDetailsStyles.facilityItem}
                >
                  <Icon size={22} />
                  <Typography sx={hotelDetailsStyles.facilityText}>
                    {facility.name}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        </Box>
      ) : null}

      <Divider sx={hotelDetailsStyles.divider} />

      <Box sx={hotelDetailsStyles.roomsSection} id="rooms">
        <Typography variant="h5" sx={hotelDetailsStyles.roomsTitle}>
          <MdEventAvailable /> Available rooms
        </Typography>

        {!criteria ? (
          <Alert severity="info" sx={hotelDetailsStyles.bookingPrompt}>
            <Box sx={hotelDetailsStyles.promptContent}>
              <Typography sx={hotelDetailsStyles.promptText}>
                Enter your stay dates and number of guests above to see
                available rooms and AI price forecasts.
              </Typography>
            </Box>
          </Alert>
        ) : isLoadingRooms ? (
          <Box sx={hotelDetailsStyles.roomsList}>
            <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
            <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
          </Box>
        ) : hasCheckedAvailability && availableRoomTypes.length === 0 ? (
          <Alert severity="warning">
            No rooms available for the selected dates and guests. Try different
            dates.
          </Alert>
        ) : (
          <Box sx={hotelDetailsStyles.roomsList}>
            {availableRoomTypes.map((roomType) => (
              <RoomTypeCard
                key={roomType._id}
                roomType={roomType}
                prediction={predictionByRoomName[roomType.name]}
                onBook={handleBook}
              />
            ))}
          </Box>
        )}
      </Box>

      <Divider sx={hotelDetailsStyles.divider} />

      <Box sx={hotelDetailsStyles.reviewsSection}>
        <HotelReviewsSummary review={hotel.review} />
        <ReviewsList reviews={reviews} />
      </Box>
    </Container>
  );
};

export default HotelDetails;
