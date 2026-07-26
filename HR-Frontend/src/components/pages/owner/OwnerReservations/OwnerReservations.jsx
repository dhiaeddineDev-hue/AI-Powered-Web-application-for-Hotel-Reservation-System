import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Box, Typography, Tabs, Tab, Skeleton, Badge } from "@mui/material";
import { MdEventNote } from "react-icons/md";
import { getMyHotel, selectMyHotel } from "@/features/HotelSlice";
import {
  getHotelReservations,
  checkInReservation,
  checkOutReservation,
  markNoShow,
  selectHotelReservations,
  selectReservationError,
  selectReservationMessage,
  selectReservationLoading,
  clearReservationMessage,
} from "@/features/ReservationSlice";
import {
  getPaymentByReservation,
  markPaidAtProperty,
  refundPayment,
  selectPaymentError,
  selectPaymentMessage,
  clearPaymentMessage,
} from "@/features/PaymentSlice";
import axiosClient from "@/app/axios";
import { useSnackbar } from "@/hooks/useSnackbar";
import { RESERVATION_STATUSES, getStatusMeta } from "@/utils/reservationStatus";
import OwnerReservationCard from "@/components/features/owner/OwnerReservationCard/OwnerReservationCard";
import { ownerReservationsStyles } from "@/components/pages/owner/OwnerReservations/OwnerReservations.styles";
const TABS = ["all", ...RESERVATION_STATUSES];
const tabLabel = (key) => (key === "all" ? "All" : getStatusMeta(key).label);
const OwnerReservations = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();

  const hotel = useSelector(selectMyHotel);
  const reservations = useSelector(selectHotelReservations);
  const reservationError = useSelector(selectReservationError);
  const reservationMessage = useSelector(selectReservationMessage);
  const paymentError = useSelector(selectPaymentError);
  const paymentMessage = useSelector(selectPaymentMessage);

  const isLoading = useSelector(
    selectReservationLoading("reservations/getHotelReservations"),
  );
  const isActing = useSelector(
    selectReservationLoading("reservations/checkInReservation"),
  );

  const [activeTab, setActiveTab] = useState("all");
  const [paymentByReservation, setPaymentByReservation] = useState({});

  const didFetchHotel = useRef(false);

  useEffect(() => {
    if (didFetchHotel.current) return;
    didFetchHotel.current = true;
    dispatch(getMyHotel());
  }, [dispatch]);

  const fetchReservations = useCallback(() => {
    if (hotel?._id) dispatch(getHotelReservations({ hotelId: hotel._id }));
  }, [dispatch, hotel?._id]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const reservationsKey = useMemo(
    () =>
      Array.isArray(reservations)
        ? reservations.map((r) => r._id).join(",")
        : "",
    [reservations],
  );

  useEffect(() => {
    let cancelled = false;
    const loadPayments = async () => {
      const list = Array.isArray(reservations) ? reservations : [];
      if (list.length === 0) {
        setPaymentByReservation({});
        return;
      }
      const entries = await Promise.all(
        list.map(async (reservation) => {
          try {
            const res = await axiosClient.get(
              `/payments/reservations/${reservation._id}`,
            );
            return [reservation._id, res.data.payment || res.data];
          } catch {
            return [reservation._id, null];
          }
        }),
      );
      if (!cancelled) {
        setPaymentByReservation(Object.fromEntries(entries));
      }
    };
    loadPayments();
    return () => {
      cancelled = true;
    };
  }, [reservationsKey, reservations]);

  useEffect(() => {
    const err = reservationError || paymentError;
    if (err) snackbar.error(err);
  }, [reservationError, paymentError]);

  useEffect(() => {
    if (reservationMessage) {
      snackbar.success(reservationMessage);
      dispatch(clearReservationMessage());
      fetchReservations();
    }
  }, [reservationMessage]);

  useEffect(() => {
    if (paymentMessage) {
      snackbar.success(paymentMessage);
      dispatch(clearPaymentMessage());
      fetchReservations();
    }
  }, [paymentMessage]);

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
    if (activeTab === "all") return list;
    return list.filter((r) => r.status === activeTab);
  }, [reservations, activeTab]);

  const handleCheckIn = (reservation) =>
    dispatch(checkInReservation(reservation._id));
  const handleCheckOut = (reservation) =>
    dispatch(checkOutReservation(reservation._id));
  const handleNoShow = (reservation) => dispatch(markNoShow(reservation._id));
  const handleMarkPaid = (reservation, payment) =>
    dispatch(markPaidAtProperty(payment._id));
  const handleRefund = (reservation, payment) =>
    dispatch(refundPayment(payment._id));

  if (isLoading && (!reservations || reservations.length === 0)) {
    return (
      <Box sx={ownerReservationsStyles.list}>
        {[1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={280}
            sx={{ borderRadius: 3 }}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box sx={ownerReservationsStyles.page}>
      <Box sx={ownerReservationsStyles.header}>
        <Typography variant="h5" sx={ownerReservationsStyles.title}>
          Reservations
        </Typography>
        <Typography sx={ownerReservationsStyles.subtitle}>
          Manage guest bookings, check-ins, and payments for {hotel?.name}.
        </Typography>
      </Box>

      <Tabs
        value={activeTab}
        onChange={(_event, value) => setActiveTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        textColor="primary"
        indicatorColor="primary"
        sx={ownerReservationsStyles.tabs}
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
        <Box sx={ownerReservationsStyles.empty}>
          <MdEventNote size={48} />
          <Typography sx={ownerReservationsStyles.emptyTitle}>
            No reservations here
          </Typography>
          <Typography sx={ownerReservationsStyles.emptyText}>
            {activeTab === "all"
              ? "Your hotel has no reservations yet."
              : `No ${tabLabel(activeTab).toLowerCase()} reservations.`}
          </Typography>
        </Box>
      ) : (
        <Box sx={ownerReservationsStyles.list}>
          {filtered.map((reservation) => (
            <OwnerReservationCard
              key={reservation._id}
              reservation={reservation}
              payment={paymentByReservation[reservation._id]}
              isActing={isActing}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
              onNoShow={handleNoShow}
              onMarkPaid={handleMarkPaid}
              onRefund={handleRefund}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};

export default OwnerReservations;
