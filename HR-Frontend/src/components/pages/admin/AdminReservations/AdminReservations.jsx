import { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Badge,
  Skeleton,
  TextField,
  InputAdornment,
} from "@mui/material";
import { MdSearch, MdEventNote } from "react-icons/md";
import {
  getAllReservations,
  selectAllReservations,
  selectReservationError,
  selectReservationLoading,
} from "@/features/ReservationSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { RESERVATION_STATUSES, getStatusMeta } from "@/utils/reservationStatus";
import AdminReservationCard from "@/components/features/admin/AdminReservationCard/AdminReservationCard";
import { adminReservationsStyles } from "@/components/pages/admin/AdminReservations/AdminReservations.styles";

const TABS = ["all", ...RESERVATION_STATUSES];

const tabLabel = (key) => (key === "all" ? "All" : getStatusMeta(key).label);

const matchesSearch = (reservation, term) => {
  if (!term) return true;
  const hotel = reservation.hotel || {};
  const ownerUser = hotel.owner?.user || {};
  const guestUser = reservation.guest?.user || reservation.guest || {};
  const roomType = reservation.roomType || {};
  const haystack = [
    hotel.name,
    hotel.city,
    hotel.country,
    ownerUser.firstName,
    ownerUser.lastName,
    guestUser.firstName,
    guestUser.lastName,
    roomType.name,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return haystack.includes(term.toLowerCase());
};

const AdminReservations = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const reservations = useSelector(selectAllReservations);
  const error = useSelector(selectReservationError);
  const isLoading = useSelector(
    selectReservationLoading("reservations/getAllReservations"),
  );

  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");

  const didFetch = useRef(false);
  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;
    dispatch(getAllReservations());
  }, [dispatch]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  const counts = useMemo(() => {
    const list = Array.isArray(reservations) ? reservations : [];
    const map = { all: list.length };
    for (const status of RESERVATION_STATUSES) {
      map[status] = list.filter((r) => r.status === status).length;
    }
    return map;
  }, [reservations]);

  const filtered = useMemo(() => {
    const list = Array.isArray(reservations) ? reservations : [];
    return list
      .filter((r) => activeTab === "all" || r.status === activeTab)
      .filter((r) => matchesSearch(r, search));
  }, [reservations, activeTab, search]);

  if (isLoading && reservations.length === 0) {
    return (
      <Box sx={adminReservationsStyles.grid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={240}
            sx={{ borderRadius: 3 }}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box sx={adminReservationsStyles.page}>
      <Box sx={adminReservationsStyles.header}>
        <Box>
          <Typography variant="h5" sx={adminReservationsStyles.title}>
            Reservations
          </Typography>
          <Typography sx={adminReservationsStyles.subtitle}>
            Monitor all bookings across the platform.
          </Typography>
        </Box>
        <TextField
          size="small"
          placeholder="Search hotel, owner, or guest..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={adminReservationsStyles.search}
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

      <Tabs
        value={activeTab}
        onChange={(_event, value) => setActiveTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        textColor="primary"
        indicatorColor="primary"
        sx={adminReservationsStyles.tabs}
      >
        {TABS.map((key) => (
          <Tab
            key={key}
            value={key}
            label={`${tabLabel(key)} (${counts[key] || 0})`}
          />
        ))}
      </Tabs>

      {filtered.length === 0 ? (
        <Box sx={adminReservationsStyles.empty}>
          <MdEventNote size={48} />
          <Typography sx={adminReservationsStyles.emptyTitle}>
            No reservations here
          </Typography>
          <Typography sx={adminReservationsStyles.emptyText}>
            {search
              ? "Try a different search term."
              : activeTab === "all"
                ? "There are no reservations yet."
                : `No ${tabLabel(activeTab).toLowerCase()} reservations.`}
          </Typography>
        </Box>
      ) : (
        <Box sx={adminReservationsStyles.grid}>
          {filtered.map((reservation) => (
            <AdminReservationCard
              key={reservation._id}
              reservation={reservation}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default AdminReservations;
