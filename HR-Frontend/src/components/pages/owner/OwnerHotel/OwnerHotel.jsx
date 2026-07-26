import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Button,
  Divider,
  Skeleton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import { MdLocationOn, MdEdit, MdAdd, MdWarningAmber } from "react-icons/md";
import {
  getMyHotel,
  updateMyHotel,
  selectMyHotel,
  selectHotelError,
  selectHotelMessage,
  selectHotelFieldErrors,
  selectHotelLoading,
  clearHotelMessage,
} from "@/features/HotelSlice";
import {
  getHotelRoomTypes,
  createRoomType,
  updateRoomType,
  deleteRoomType,
  selectRoomTypes,
  selectRoomTypeError,
  selectRoomTypeMessage,
  selectRoomTypeFieldErrors,
  selectRoomTypeLoading,
  clearRoomTypeMessage,
} from "@/features/RoomTypeSlice";
import {
  getAllFacilities,
  createFacility,
  selectFacilities,
  selectFacilityError,
  selectFacilityLoading,
} from "@/features/FacilitySlice";
import {
  getPredictionsByDate,
  acceptPricePrediction,
  rejectPricePrediction,
  selectPredictions,
  selectPredictionError,
  selectPredictionMessage,
  selectPredictionLoading,
  clearPredictionMessage,
} from "@/features/PricePredictionSlice";
import { getHotelReviews, selectHotelReviews } from "@/features/ReviewSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { getFacilityIcon } from "@/utils/facilityIcons";
import HotelGallery from "@/components/features/hotels/HotelGallery/HotelGallery";
import HotelReviewsSummary from "@/components/features/hotels/HotelReviewsSummary/HotelReviewsSummary";
import ReviewsList from "@/components/features/hotels/ReviewsList/ReviewsList";
import PredictionDatePicker from "@/components/features/owner/PredictionDatePicker/PredictionDatePicker";
import OwnerRoomTypeCard from "@/components/features/owner/OwnerRoomTypeCard/OwnerRoomTypeCard";
import EditHotelDialog from "@/components/features/owner/EditHotelDialog/EditHotelDialog";
import RoomTypeFormDialog from "@/components/features/owner/RoomTypeFormDialog/RoomTypeFormDialog";
import { ownerHotelStyles } from "@/components/pages/owner/OwnerHotel/OwnerHotel.styles";

const OwnerHotel = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const hotel = useSelector(selectMyHotel);
  const roomTypes = useSelector(selectRoomTypes);
  const allFacilities = useSelector(selectFacilities);
  const predictions = useSelector(selectPredictions);
  const reviews = useSelector(selectHotelReviews);

  const hotelError = useSelector(selectHotelError);
  const hotelMessage = useSelector(selectHotelMessage);
  const hotelFieldErrors = useSelector(selectHotelFieldErrors);
  const roomTypeError = useSelector(selectRoomTypeError);
  const roomTypeMessage = useSelector(selectRoomTypeMessage);
  const roomTypeFieldErrors = useSelector(selectRoomTypeFieldErrors);
  const facilityError = useSelector(selectFacilityError);
  const predictionError = useSelector(selectPredictionError);
  const predictionMessage = useSelector(selectPredictionMessage);

  const isLoadingHotel = useSelector(selectHotelLoading("hotels/getMyHotel"));
  const isSavingHotel = useSelector(selectHotelLoading("hotels/updateMyHotel"));
  const isSavingRoom = useSelector(
    selectRoomTypeLoading("roomTypes/updateRoomType"),
  );
  const isCreatingRoom = useSelector(
    selectRoomTypeLoading("roomTypes/createRoomType"),
  );
  const isCreatingFacility = useSelector(
    selectFacilityLoading("facilities/createFacility"),
  );
  const isAccepting = useSelector(
    selectPredictionLoading("pricePredictions/acceptPricePrediction"),
  );
  const isRejecting = useSelector(
    selectPredictionLoading("pricePredictions/rejectPricePrediction"),
  );

  const [predictionDate, setPredictionDate] = useState("");
  const [editHotelOpen, setEditHotelOpen] = useState(false);
  const [editRoomTarget, setEditRoomTarget] = useState(null);
  const [createRoomOpen, setCreateRoomOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [decidedPredictions, setDecidedPredictions] = useState({});

  useEffect(() => {
    dispatch(getMyHotel());
    dispatch(getAllFacilities());
  }, [dispatch]);

  useEffect(() => {
    if (hotel?._id) {
      dispatch(getHotelRoomTypes(hotel._id));
      dispatch(getHotelReviews(hotel._id));
    }
  }, [dispatch, hotel?._id]);

  useEffect(() => {
    const err = hotelError || roomTypeError || facilityError || predictionError;
    if (err) snackbar.error(err);
  }, [hotelError, roomTypeError, facilityError, predictionError, snackbar]);

  useEffect(() => {
    if (hotelMessage) {
      snackbar.success(hotelMessage);
      setEditHotelOpen(false);
      dispatch(clearHotelMessage());
      dispatch(getMyHotel());
    }
  }, [hotelMessage, dispatch, snackbar]);

  useEffect(() => {
    if (roomTypeMessage) {
      snackbar.success(roomTypeMessage);
      setEditRoomTarget(null);
      setCreateRoomOpen(false);
      setDeleteTarget(null);
      dispatch(clearRoomTypeMessage());
      dispatch(getMyHotel());
      if (hotel?._id) dispatch(getHotelRoomTypes(hotel._id));
    }
  }, [roomTypeMessage, dispatch, snackbar, hotel?._id]);

  useEffect(() => {
    if (predictionMessage) {
      snackbar.success(predictionMessage);
      dispatch(clearPredictionMessage());
      if (hotel?._id) {
        dispatch(getHotelRoomTypes(hotel._id));
        if (predictionDate)
          dispatch(
            getPredictionsByDate({
              hotelId: hotel._id,
              checkInDate: predictionDate,
            }),
          );
      }
    }
  }, [predictionMessage, dispatch, snackbar, hotel?._id, predictionDate]);

  useEffect(() => {
    if (predictionDate && hotel?._id) {
      setDecidedPredictions({});
      dispatch(
        getPredictionsByDate({
          hotelId: hotel._id,
          checkInDate: predictionDate,
        }),
      );
    }
  }, [predictionDate, hotel?._id, dispatch]);

  const predictionByRoomName = useMemo(() => {
    const map = {};
    for (const pred of predictions) {
      const name = pred.roomType?.name;
      if (name) map[name] = pred;
    }
    return map;
  }, [predictions]);

  const handleCreateFacility = (name, type) => {
    dispatch(createFacility({ name, type }));
  };

  const handleSaveHotel = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("country", data.country);
    formData.append("facilities", JSON.stringify(data.facilities));
    formData.append("imagesToRemove", JSON.stringify(data.imagesToRemove));
    data.newImages.forEach((file) => formData.append("images", file));
    dispatch(updateMyHotel(formData));
  };

  const handleSaveRoom = (roomTypeData) => {
    dispatch(
      updateRoomType({
        roomTypeId: editRoomTarget._id,
        hotelId: hotel._id,
        roomTypeData,
      }),
    );
  };

  const handleCreateRoom = (roomTypeData) => {
    dispatch(createRoomType({ hotelId: hotel._id, roomTypeData }));
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      dispatch(
        deleteRoomType({ roomTypeId: deleteTarget._id, hotelId: hotel._id }),
      );
    }
  };

  const handleAccept = (prediction) => {
    dispatch(acceptPricePrediction(prediction._id));
    setDecidedPredictions((prev) => ({
      ...prev,
      [prediction._id]: "accepted",
    }));
  };

  const handleReject = (prediction) => {
    dispatch(rejectPricePrediction(prediction._id));
    setDecidedPredictions((prev) => ({
      ...prev,
      [prediction._id]: "rejected",
    }));
  };

  if (isLoadingHotel && !hotel) {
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
      <Box sx={ownerHotelStyles.empty}>
        <Typography color="text.secondary">
          No hotel is linked to your account yet.
        </Typography>
      </Box>
    );
  }

  const facilities = hotel.facilities || [];
  const location = [hotel.address, hotel.city, hotel.country]
    .filter(Boolean)
    .join(", ");

  return (
    <Box sx={ownerHotelStyles.page}>
      <HotelGallery images={hotel.images} hotelName={hotel.name} />

      <Box sx={ownerHotelStyles.header}>
        <Box sx={ownerHotelStyles.headerMain}>
          <Typography variant="h4" sx={ownerHotelStyles.name}>
            {hotel.name}
          </Typography>
          <Box sx={ownerHotelStyles.location}>
            <MdLocationOn size={18} />
            <Typography>{location}</Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<MdEdit />}
          onClick={() => setEditHotelOpen(true)}
        >
          Edit hotel
        </Button>
      </Box>

      {hotel.description ? (
        <Typography sx={ownerHotelStyles.description}>
          {hotel.description}
        </Typography>
      ) : null}

      {facilities.length > 0 ? (
        <Box sx={ownerHotelStyles.facilitiesSection}>
          <Typography sx={ownerHotelStyles.sectionTitle}>
            Hotel facilities
          </Typography>
          <Box sx={ownerHotelStyles.facilitiesGrid}>
            {facilities.map((facility, i) => {
              const Icon = getFacilityIcon(facility);
              return (
                <Chip
                  key={facility._id || facility.slug || i}
                  icon={<Icon size={16} />}
                  label={facility.name}
                  variant="outlined"
                  sx={ownerHotelStyles.facilityChip}
                />
              );
            })}
          </Box>
        </Box>
      ) : null}

      <Divider sx={ownerHotelStyles.divider} />

      <Box sx={ownerHotelStyles.roomsSection}>
        <Box sx={ownerHotelStyles.roomsHeader}>
          <Typography sx={ownerHotelStyles.sectionTitle}>Room types</Typography>
          <Button
            variant="contained"
            color="secondary"
            startIcon={<MdAdd />}
            onClick={() => setCreateRoomOpen(true)}
          >
            Add room type
          </Button>
        </Box>

        <PredictionDatePicker
          value={predictionDate}
          onChange={setPredictionDate}
        />

        <Box sx={ownerHotelStyles.roomsList}>
          {roomTypes.map((roomType) => {
            const pred = predictionByRoomName[roomType.name];
            return (
              <OwnerRoomTypeCard
                key={roomType._id}
                roomType={roomType}
                prediction={pred}
                decision={pred ? decidedPredictions[pred._id] : null}
                isDeciding={isAccepting || isRejecting}
                onEdit={setEditRoomTarget}
                onDelete={setDeleteTarget}
                onAcceptPrediction={handleAccept}
                onRejectPrediction={handleReject}
              />
            );
          })}
        </Box>
      </Box>

      <Divider sx={ownerHotelStyles.divider} />

      <Box sx={ownerHotelStyles.reviewsSection}>
        <Typography sx={ownerHotelStyles.sectionTitle}>
          Guest reviews
        </Typography>
        <HotelReviewsSummary review={hotel.review} />
        <ReviewsList reviews={reviews} />
      </Box>

      <EditHotelDialog
        open={editHotelOpen}
        hotel={hotel}
        allFacilities={allFacilities}
        fieldErrors={hotelFieldErrors || {}}
        isSubmitting={isSavingHotel}
        isCreatingFacility={isCreatingFacility}
        onCreateFacility={handleCreateFacility}
        onClose={() => setEditHotelOpen(false)}
        onSubmit={handleSaveHotel}
      />

      <RoomTypeFormDialog
        open={Boolean(editRoomTarget)}
        mode="edit"
        roomType={editRoomTarget}
        allFacilities={allFacilities}
        fieldErrors={roomTypeFieldErrors || {}}
        isSubmitting={isSavingRoom}
        isCreatingFacility={isCreatingFacility}
        onCreateFacility={handleCreateFacility}
        onClose={() => setEditRoomTarget(null)}
        onSubmit={handleSaveRoom}
      />

      <RoomTypeFormDialog
        open={createRoomOpen}
        mode="create"
        roomType={null}
        allFacilities={allFacilities}
        fieldErrors={roomTypeFieldErrors || {}}
        isSubmitting={isCreatingRoom}
        isCreatingFacility={isCreatingFacility}
        onCreateFacility={handleCreateFacility}
        onClose={() => setCreateRoomOpen(false)}
        onSubmit={handleCreateRoom}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={ownerHotelStyles.deleteTitle}>
          <MdWarningAmber size={24} />
          Delete room type?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.name}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={ownerHotelStyles.deleteActions}>
          <Button color="inherit" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button variant="contained" color="error" onClick={confirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default OwnerHotel;
