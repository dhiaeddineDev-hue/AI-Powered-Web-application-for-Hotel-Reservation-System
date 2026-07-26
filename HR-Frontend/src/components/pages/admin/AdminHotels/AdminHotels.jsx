import { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  Skeleton,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import { MdAdd, MdSearch, MdWarningAmber, MdApartment } from "react-icons/md";
import {
  getAllHotels,
  createHotel,
  deleteHotel,
  selectAllHotels,
  selectHotelError,
  selectHotelFieldErrors,
  selectHotelMessage,
  selectHotelLoading,
  clearHotelMessage,
  clearHotelFieldErrors,
} from "@/features/HotelSlice";
import { getAllOwners, selectOwners } from "@/features/OwnerSlice";
import {
  getAllFacilities,
  createFacility,
  selectFacilities,
  selectFacilityLoading,
} from "@/features/FacilitySlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import AdminHotelCard from "@/components/features/admin/AdminHotelCard/AdminHotelCard";
import CreateHotelDialog from "@/components/features/admin/CreateHotelDialog/CreateHotelDialog";
import { adminHotelsStyles } from "@/components/pages/admin/AdminHotels/AdminHotels.styles";

const matchesSearch = (hotel, term) => {
  if (!term) return true;
  const owner = hotel.owner?.user || {};
  const haystack = [
    hotel.name,
    hotel.city,
    hotel.country,
    hotel.address,
    owner.firstName,
    owner.lastName,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(term.toLowerCase());
};

const AdminHotels = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();

  const hotels = useSelector(selectAllHotels);
  const owners = useSelector(selectOwners);
  const allFacilities = useSelector(selectFacilities);
  const error = useSelector(selectHotelError);
  const message = useSelector(selectHotelMessage);
  const fieldErrors = useSelector(selectHotelFieldErrors);
  const isLoading = useSelector(selectHotelLoading("hotels/getAllHotels"));
  const isCreating = useSelector(selectHotelLoading("hotels/createHotel"));
  const isCreatingFacility = useSelector(
    selectFacilityLoading("facilities/createFacility"),
  );

  const [search, setSearch] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const didFetch = useRef(false);
  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;
    dispatch(getAllHotels());
    dispatch(getAllOwners());
    dispatch(getAllFacilities());
  }, [dispatch]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) {
      snackbar.success(message);
      dispatch(clearHotelMessage());
      setCreateOpen(false);
      setDeleteTarget(null);
      dispatch(getAllHotels());
    }
  }, [message, dispatch, snackbar]);

  const filtered = useMemo(() => {
    const arr = Array.isArray(hotels) ? hotels : [];
    return arr.filter((h) => matchesSearch(h, search));
  }, [hotels, search]);

  const openCreate = () => {
    dispatch(clearHotelFieldErrors());
    setCreateOpen(true);
  };

  const handleCreateFacility = (name, type) => {
    dispatch(createFacility({ name, type }));
  };

  const handleCreate = (data) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("address", data.address);
    formData.append("city", data.city);
    formData.append("country", data.country);
    formData.append("owner", data.owner);
    formData.append("facilities", JSON.stringify(data.facilities));
    data.newImages.forEach((file) => formData.append("images", file));
    dispatch(createHotel(formData));
  };

  const confirmDelete = () => {
    if (deleteTarget) dispatch(deleteHotel(deleteTarget._id));
  };

  return (
    <Box sx={adminHotelsStyles.page}>
      <Box sx={adminHotelsStyles.header}>
        <Box>
          <Typography variant="h5" sx={adminHotelsStyles.title}>
            Hotels
          </Typography>
          <Typography sx={adminHotelsStyles.subtitle}>
            View, create, and remove hotels across the platform.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<MdAdd />}
          onClick={openCreate}
        >
          Create hotel
        </Button>
      </Box>

      <Box sx={adminHotelsStyles.controls}>
        <Typography sx={adminHotelsStyles.count}>
          {filtered.length} {filtered.length === 1 ? "hotel" : "hotels"}
        </Typography>
        <TextField
          size="small"
          placeholder="Search hotels or owners..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={adminHotelsStyles.search}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <MdSearch />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      {isLoading && hotels.length === 0 ? (
        <Box sx={adminHotelsStyles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={280}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={adminHotelsStyles.empty}>
          <MdApartment size={48} />
          <Typography sx={adminHotelsStyles.emptyTitle}>
            No hotels found
          </Typography>
          <Typography sx={adminHotelsStyles.emptyText}>
            {search
              ? "Try a different search term."
              : "Create your first hotel to get started."}
          </Typography>
        </Box>
      ) : (
        <Box sx={adminHotelsStyles.grid}>
          {filtered.map((hotel) => (
            <AdminHotelCard
              key={hotel._id}
              hotel={hotel}
              onView={(h) => navigate(`/admin/hotels/${h._id}`)}
              onDelete={setDeleteTarget}
            />
          ))}
        </Box>
      )}

      <CreateHotelDialog
        open={createOpen}
        owners={owners}
        allFacilities={allFacilities}
        fieldErrors={fieldErrors || {}}
        isSubmitting={isCreating}
        isCreatingFacility={isCreatingFacility}
        onCreateFacility={handleCreateFacility}
        onClose={() => setCreateOpen(false)}
        onSubmit={handleCreate}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={adminHotelsStyles.deleteTitle}>
          <MdWarningAmber size={24} />
          Delete hotel?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.name}</strong>? This will remove the hotel
            and its room types. This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={adminHotelsStyles.deleteActions}>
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

export default AdminHotels;
