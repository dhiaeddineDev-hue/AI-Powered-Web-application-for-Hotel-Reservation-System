import { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  Badge,
  Skeleton,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";
import {
  MdGroups,
  MdAdd,
  MdSearch,
  MdWarningAmber,
  MdPersonOff,
} from "react-icons/md";
import {
  getAllOwners,
  createOwner,
  updateOwner,
  deleteOwner,
  selectOwners,
  selectOwnerError,
  selectOwnerFieldErrors,
  selectOwnerMessage,
  selectOwnerLoading,
  clearOwnerMessage,
  clearOwnerFieldErrors,
} from "@/features/OwnerSlice";
import {
  getAllGuests,
  deleteGuest,
  selectGuests,
  selectGuestError,
  selectGuestMessage,
  selectGuestLoading,
  clearGuestMessage,
} from "@/features/GuestSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import UserCard from "@/components/features/admin/UserCard/UserCard";
import UserDetailsDialog from "@/components/features/admin/UserDetailsDialog/UserDetailsDialog";
import OwnerFormDialog from "@/components/features/admin/OwnerFormDialog/OwnerFormDialog";
import { adminUsersStyles } from "@/components/pages/admin/AdminUsers/AdminUsers.styles";
const TABS = ["owners", "guests"];
const matchesSearch = (user, term) => {
  if (!term) return true;
  const u = user.user || {};
  const haystack = [
    u.firstName,
    u.lastName,
    u.email,
    u.username,
    user.country,
    user.city,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(term.toLowerCase());
};

const AdminUsers = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const owners = useSelector(selectOwners);
  const guests = useSelector(selectGuests);
  const ownerError = useSelector(selectOwnerError);
  const ownerMessage = useSelector(selectOwnerMessage);
  const ownerFieldErrors = useSelector(selectOwnerFieldErrors);
  const guestError = useSelector(selectGuestError);
  const guestMessage = useSelector(selectGuestMessage);

  const isLoadingOwners = useSelector(
    selectOwnerLoading("owners/getAllOwners"),
  );
  const isLoadingGuests = useSelector(
    selectGuestLoading("guests/getAllGuests"),
  );
  const isCreating = useSelector(selectOwnerLoading("owners/createOwner"));
  const isUpdating = useSelector(selectOwnerLoading("owners/updateOwner"));

  const [tab, setTab] = useState("owners");
  const [search, setSearch] = useState("");
  const [detailsTarget, setDetailsTarget] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const didFetch = useRef(false);
  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;
    dispatch(getAllOwners());
    dispatch(getAllGuests());
  }, [dispatch]);

  useEffect(() => {
    const err = ownerError || guestError;
    if (err) snackbar.error(err);
  }, [ownerError, guestError, snackbar]);

  useEffect(() => {
    if (ownerMessage) {
      snackbar.success(ownerMessage);
      dispatch(clearOwnerMessage());
      setFormOpen(false);
      setEditTarget(null);
      setDeleteTarget(null);
      dispatch(getAllOwners());
    }
  }, [ownerMessage, dispatch, snackbar]);

  useEffect(() => {
    if (guestMessage) {
      snackbar.success(guestMessage);
      dispatch(clearGuestMessage());
      setDeleteTarget(null);
      dispatch(getAllGuests());
    }
  }, [guestMessage, dispatch, snackbar]);

  const list = tab === "owners" ? owners : guests;
  const filtered = useMemo(() => {
    const arr = Array.isArray(list) ? list : [];
    return arr.filter((u) => matchesSearch(u, search));
  }, [list, search]);

  const openCreate = () => {
    dispatch(clearOwnerFieldErrors());
    setEditTarget(null);
    setFormOpen(true);
  };

  const openEdit = (owner) => {
    dispatch(clearOwnerFieldErrors());
    setEditTarget(owner);
    setFormOpen(true);
  };

  const handleFormSubmit = (payload) => {
    if (payload.mode === "create") {
      dispatch(
        createOwner({
          userData: payload.userData,
          ownerData: payload.ownerData,
        }),
      );
    } else {
      const formData = new FormData();
      formData.append("userData", JSON.stringify(payload.userData));
      formData.append("ownerData", JSON.stringify(payload.ownerData));
      if (payload.imageFile) {
        formData.append("profileImage", payload.imageFile);
      }
      dispatch(updateOwner({ userId: payload.userId, formData }));
    }
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const userId =
      deleteTarget.user?._id || deleteTarget.user || deleteTarget._id;
    if (tab === "owners") dispatch(deleteOwner(userId));
    else dispatch(deleteGuest(userId));
  };

  const isLoading =
    (tab === "owners" && isLoadingOwners && owners.length === 0) ||
    (tab === "guests" && isLoadingGuests && guests.length === 0);
  const counts = useMemo(() => {
    const map = {};
    for (const users of TABS) {
      map[users] = users === "owners" ? owners.length : guests.length;
    }
    return map;
  }, [owners, guests]);
  return (
    <Box sx={adminUsersStyles.page}>
      <Box sx={adminUsersStyles.header}>
        <Box>
          <Typography variant="h5" sx={adminUsersStyles.title}>
            Users
          </Typography>
          <Typography sx={adminUsersStyles.subtitle}>
            Manage hotel owners and platform guests.
          </Typography>
        </Box>
        {tab === "owners" ? (
          <Button
            variant="contained"
            color="primary"
            startIcon={<MdAdd />}
            onClick={openCreate}
          >
            Create owner
          </Button>
        ) : null}
      </Box>

      <Box sx={adminUsersStyles.controls}>
        <Tabs
          value={tab}
          onChange={(_, value) => {
            setTab(value);
            setSearch("");
          }}
          sx={adminUsersStyles.tabs}
        >
          {TABS.map((key) => (
            <Tab
              key={key}
              value={key}
              label={`${key[0].toUpperCase() + key.slice(1)} (${counts[key] || 0})`}
            />
          ))}
        </Tabs>

        <TextField
          size="small"
          placeholder={`Search ${tab}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={adminUsersStyles.search}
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

      {isLoading ? (
        <Box sx={adminUsersStyles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={180}
              sx={{ borderRadius: 3 }}
            />
          ))}
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={adminUsersStyles.empty}>
          <MdPersonOff size={48} />
          <Typography sx={adminUsersStyles.emptyTitle}>
            No {tab} found
          </Typography>
          <Typography sx={adminUsersStyles.emptyText}>
            {search
              ? "Try a different search term."
              : `There are no ${tab} yet.`}
          </Typography>
        </Box>
      ) : (
        <Box sx={adminUsersStyles.grid}>
          {filtered.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              type={tab === "owners" ? "owner" : "guest"}
              onView={setDetailsTarget}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </Box>
      )}

      <UserDetailsDialog
        open={Boolean(detailsTarget)}
        user={detailsTarget}
        type={tab === "owners" ? "owner" : "guest"}
        onClose={() => setDetailsTarget(null)}
      />

      <OwnerFormDialog
        open={formOpen}
        mode={editTarget ? "edit" : "create"}
        owner={editTarget}
        fieldErrors={ownerFieldErrors || {}}
        isSubmitting={isCreating || isUpdating}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
      />

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={adminUsersStyles.deleteTitle}>
          <MdWarningAmber size={24} />
          Delete {tab === "owners" ? "owner" : "guest"}?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete{" "}
            <strong>
              {`${deleteTarget?.user?.firstName || ""} ${
                deleteTarget?.user?.lastName || ""
              }`.trim() || "this user"}
            </strong>
            ? This action cannot be undone
            {tab === "owners"
              ? " and may affect their hotel and reservations."
              : "."}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={adminUsersStyles.deleteActions}>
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

export default AdminUsers;
