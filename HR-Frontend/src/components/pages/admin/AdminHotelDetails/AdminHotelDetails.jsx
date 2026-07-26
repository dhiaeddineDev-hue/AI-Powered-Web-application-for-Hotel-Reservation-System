import { useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Button,
  Divider,
  Skeleton,
  Chip,
} from "@mui/material";
import { MdLocationOn, MdArrowBack, MdPerson } from "react-icons/md";
import {
  getHotel,
  selectSelectedHotel,
  selectHotelError,
  selectHotelLoading,
  clearSelectedHotel,
} from "@/features/HotelSlice";
import { getHotelReviews, selectHotelReviews } from "@/features/ReviewSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { getFacilityIcon } from "@/utils/facilityIcons";
import { buildImageUrl } from "@/utils/imageUrl";
import HotelGallery from "@/components/features/hotels/HotelGallery/HotelGallery";
import HotelReviewsSummary from "@/components/features/hotels/HotelReviewsSummary/HotelReviewsSummary";
import ReviewsList from "@/components/features/hotels/ReviewsList/ReviewsList";
import AdminRoomTypeCard from "@/components/features/admin/AdminRoomTypeCard/AdminRoomTypeCard";
import { adminHotelDetailsStyles } from "@/components/pages/admin/AdminHotelDetails/AdminHotelDetails.styles";

const AdminHotelDetails = () => {
  const { hotelId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const hotel = useSelector(selectSelectedHotel);
  const reviews = useSelector(selectHotelReviews);
  const error = useSelector(selectHotelError);
  const isLoading = useSelector(selectHotelLoading("hotels/getHotel"));

  const didFetch = useRef(null);
  useEffect(() => {
    if (didFetch.current === hotelId) return;
    didFetch.current = hotelId;
    dispatch(getHotel(hotelId));
    dispatch(getHotelReviews(hotelId));
    return () => {
      dispatch(clearSelectedHotel());
    };
  }, [dispatch, hotelId]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  if (isLoading && !hotel) {
    return (
      <Box>
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: 3 }} />
        <Skeleton variant="text" width="40%" height={48} sx={{ mt: 3 }} />
        <Skeleton
          variant="rounded"
          height={200}
          sx={{ mt: 2, borderRadius: 3 }}
        />
      </Box>
    );
  }

  if (!hotel) {
    return (
      <Box sx={adminHotelDetailsStyles.empty}>
        <Typography color="text.secondary">Hotel not found.</Typography>
        <Button
          variant="outlined"
          startIcon={<MdArrowBack />}
          onClick={() => navigate("/admin/hotels")}
          sx={{ mt: 2 }}
        >
          Back to hotels
        </Button>
      </Box>
    );
  }

  const facilities = hotel.facilities || [];
  const owner = hotel.owner || {};
  const ownerUser = owner.user || {};
  const ownerName =
    `${ownerUser.firstName || ""} ${ownerUser.lastName || ""}`.trim() ||
    "Unassigned";
  const location = [hotel.address, hotel.city, hotel.country]
    .filter(Boolean)
    .join(", ");
  const roomTypeList = Array.isArray(hotel.roomTypes) ? hotel.roomTypes : [];

  return (
    <Box sx={adminHotelDetailsStyles.page}>
      <Button
        variant="text"
        color="inherit"
        startIcon={<MdArrowBack />}
        onClick={() => navigate("/admin/hotels")}
        sx={adminHotelDetailsStyles.backBtn}
      >
        Back to hotels
      </Button>

      <HotelGallery images={hotel.images} hotelName={hotel.name} />

      <Box sx={adminHotelDetailsStyles.header}>
        <Box sx={adminHotelDetailsStyles.headerMain}>
          <Typography variant="h4" sx={adminHotelDetailsStyles.name}>
            {hotel.name}
          </Typography>
          <Box sx={adminHotelDetailsStyles.location}>
            <MdLocationOn size={18} />
            <Typography>{location}</Typography>
          </Box>
        </Box>
        <Box sx={adminHotelDetailsStyles.ownerCard}>
          {ownerUser.profileImage ? (
            <Box
              component="img"
              src={buildImageUrl(ownerUser.profileImage)}
              alt={ownerName}
              sx={adminHotelDetailsStyles.ownerAvatar}
            />
          ) : (
            <Box sx={adminHotelDetailsStyles.ownerAvatarFallback}>
              <MdPerson size={20} />
            </Box>
          )}
          <Box>
            <Typography sx={adminHotelDetailsStyles.ownerLabel}>
              Owner
            </Typography>
            <Typography sx={adminHotelDetailsStyles.ownerName}>
              {ownerName}
            </Typography>
          </Box>
        </Box>
      </Box>

      {hotel.description ? (
        <Typography sx={adminHotelDetailsStyles.description}>
          {hotel.description}
        </Typography>
      ) : null}

      {facilities.length > 0 ? (
        <Box sx={adminHotelDetailsStyles.facilitiesSection}>
          <Typography sx={adminHotelDetailsStyles.sectionTitle}>
            Hotel facilities
          </Typography>
          <Box sx={adminHotelDetailsStyles.facilitiesGrid}>
            {facilities.map((facility, i) => {
              const Icon = getFacilityIcon(facility);
              return (
                <Chip
                  key={facility._id || facility.slug || i}
                  icon={<Icon size={16} />}
                  label={facility.name}
                  variant="outlined"
                  sx={adminHotelDetailsStyles.facilityChip}
                />
              );
            })}
          </Box>
        </Box>
      ) : null}

      <Divider sx={adminHotelDetailsStyles.divider} />

      <Box sx={adminHotelDetailsStyles.roomsSection}>
        <Typography sx={adminHotelDetailsStyles.sectionTitle}>
          Room types
        </Typography>
        {roomTypeList.length === 0 ? (
          <Typography sx={adminHotelDetailsStyles.emptyText}>
            This hotel has no room types yet.
          </Typography>
        ) : (
          <Box sx={adminHotelDetailsStyles.roomsList}>
            {roomTypeList.map((roomType) => (
              <AdminRoomTypeCard key={roomType._id} roomType={roomType} />
            ))}
          </Box>
        )}
      </Box>

      <Divider sx={adminHotelDetailsStyles.divider} />

      <Box sx={adminHotelDetailsStyles.reviewsSection}>
        <Typography sx={adminHotelDetailsStyles.sectionTitle}>
          Guest reviews
        </Typography>
        <HotelReviewsSummary review={hotel.review} />
        <ReviewsList reviews={reviews} />
      </Box>
    </Box>
  );
};

export default AdminHotelDetails;
