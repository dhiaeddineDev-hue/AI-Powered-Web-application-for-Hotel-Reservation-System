import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from "@mui/material";
import { MdEventNote, MdWarningAmber } from "react-icons/md";
import {
  getMyReservations,
  updateReservation,
  cancelReservation,
  selectMyReservations,
  selectReservationError,
  selectReservationMessage,
  selectReservationLoading,
  clearReservationMessage,
} from "@/features/ReservationSlice";
import {
  getMyPayments,
  confirmPayment,
  selectMyPayments,
  selectPaymentError,
  selectPaymentMessage,
  clearPaymentMessage,
} from "@/features/PaymentSlice";
import {
  createReview,
  getMyReviews,
  selectMyReviews,
  selectReviewMessage,
  selectReviewLoading,
  clearReviewMessage,
} from "@/features/ReviewSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { RESERVATION_STATUSES, getStatusMeta } from "@/utils/reservationStatus";
import ReservationCard from "@/components/features/reservations/ReservationCard/ReservationCard";
import ReviewDialog from "@/components/features/reservations/ReviewDialog/ReviewDialog";
import EditReservationDialog from "@/components/features/reservations/EditReservationDialog/EditReservationDialog";
import { reservationsStyles } from "@/components/pages/Reservations/Reservations.styles";

const TABS = ["all", ...RESERVATION_STATUSES];

const tabLabel = (key) => (key === "all" ? "All" : getStatusMeta(key).label);

const Reservations = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const navigate = useNavigate();

  const reservations = useSelector(selectMyReservations);
  const payments = useSelector(selectMyPayments);
  const myReviews = useSelector(selectMyReviews);
  const error = useSelector(selectReservationError);
  const reservationMessage = useSelector(selectReservationMessage);
  const isLoading = useSelector(
    selectReservationLoading("reservations/getMyReservations"),
  );
  const isUpdating = useSelector(
    selectReservationLoading("reservations/updateReservation"),
  );
  const isCancelling = useSelector(
    selectReservationLoading("reservations/cancelReservation"),
  );
  const paymentError = useSelector(selectPaymentError);
  const paymentMessage = useSelector(selectPaymentMessage);
  const reviewMessage = useSelector(selectReviewMessage);
  const isSubmittingReview = useSelector(
    selectReviewLoading("reviews/createReview"),
  );

  const [activeTab, setActiveTab] = useState("all");
  const [reviewTarget, setReviewTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const refresh = useCallback(() => {
    dispatch(getMyReservations());
    dispatch(getMyPayments());
    dispatch(getMyReviews());
  }, [dispatch]);

  const didFetch = useRef(false);
  useEffect(() => {
    if (didFetch.current) return;
    didFetch.current = true;
    refresh();
  }, [refresh]);

  useEffect(() => {
    const err = error || paymentError;
    if (err) snackbar.error(err);
  }, [error, paymentError]);

  useEffect(() => {
    if (reviewMessage) {
      snackbar.success(reviewMessage);
      setReviewTarget(null);
      dispatch(clearReviewMessage());
      refresh();
    }
  }, [reviewMessage]);

  useEffect(() => {
    if (reservationMessage) {
      snackbar.success(reservationMessage);
      setEditTarget(null);
      dispatch(clearReservationMessage());
      refresh();
    }
  }, [reservationMessage]);

  useEffect(() => {
    if (paymentMessage) {
      snackbar.success(paymentMessage);
      dispatch(clearPaymentMessage());
      refresh();
    }
  }, [paymentMessage]);

  const paymentByReservation = useMemo(() => {
    const map = {};
    const list = Array.isArray(payments) ? payments : [];
    for (const payment of list) {
      const resId = payment.reservation?._id || payment.reservation;
      if (resId) map[resId] = payment;
    }
    return map;
  }, [payments]);

  const reviewByReservation = useMemo(() => {
    const map = {};
    const list = Array.isArray(myReviews) ? myReviews : [];
    for (const review of list) {
      const resId = review.reservation?._id || review.reservation;
      if (resId) map[resId] = review;
      const hotelId = review.hotel?._id || review.hotel;
      const checkIn = review.reservation?.checkInDate;
      if (hotelId && checkIn) {
        map[`${hotelId}_${checkIn}`] = review;
      }
    }
    return map;
  }, [myReviews]);

  const reservationHasReview = useCallback(
    (reservation) => {
      if (reviewByReservation[reservation._id]) return true;
      const hotelId = reservation.hotel?._id || reservation.hotel;
      const key = `${hotelId}_${reservation.checkInDate}`;
      return Boolean(reviewByReservation[key]);
    },
    [reviewByReservation],
  );

  const counts = useMemo(() => {
    const map = { all: reservations.length };
    for (const status of RESERVATION_STATUSES) {
      map[status] = reservations.filter((r) => r.status === status).length;
    }
    return map;
  }, [reservations]);

  const filtered = useMemo(() => {
    if (activeTab === "all") return reservations;
    return reservations.filter((r) => r.status === activeTab);
  }, [reservations, activeTab]);

  const handleSubmitReview = (reviewData) => {
    const hotelId = reviewTarget.hotel?._id || reviewTarget.hotel;
    dispatch(
      createReview({ hotelId, reservId: reviewTarget._id, reviewData }),
    );
  };

  const handleConfirm = (reservation) => {
    const payment = paymentByReservation[reservation._id];
    if (!payment) {
      snackbar.error("Payment record not found for this reservation.");
      return;
    }
    dispatch(confirmPayment(payment._id));
  };

  const handleSubmitEdit = (reservationData) => {
    dispatch(
      updateReservation({ reservId: editTarget._id, reservationData }),
    );
  };

  const confirmCancel = () => {
    if (cancelTarget) {
      dispatch(cancelReservation(cancelTarget._id));
      setCancelTarget(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={reservationsStyles.page}>
      <Typography variant="h4" sx={reservationsStyles.title}>
        My reservations
      </Typography>

      <Box sx={reservationsStyles.tabsWrap}>
        <Tabs
          value={activeTab}
          onChange={(_event, value) => setActiveTab(value)}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
        >
          {TABS.map((key) => (
            <Tab
              key={key}
              value={key}
              label={`${tabLabel(key)} (${counts[key] || 0})`}
              sx={reservationsStyles.tab}
            />
          ))}
        </Tabs>
      </Box>

      {isLoading && reservations.length === 0 ? (
        <Box sx={reservationsStyles.list}>
          <Skeleton variant="rounded" height={280} sx={{ borderRadius: 3 }} />
          <Skeleton variant="rounded" height={280} sx={{ borderRadius: 3 }} />
        </Box>
      ) : filtered.length === 0 ? (
        <Box sx={reservationsStyles.empty}>
          <MdEventNote size={52} />
          <Typography variant="h6" sx={reservationsStyles.emptyTitle}>
            No reservations here
          </Typography>
          <Typography color="text.secondary">
            {activeTab === "all"
              ? "You haven't made any reservations yet."
              : `You have no ${tabLabel(activeTab).toLowerCase()} reservations.`}
          </Typography>
        </Box>
      ) : (
        <Box sx={reservationsStyles.list}>
          {filtered.map((reservation) => (
            <ReservationCard
              key={reservation._id}
              reservation={reservation}
              payment={paymentByReservation[reservation._id]}
              hasReview={reservationHasReview(reservation)}
              onReview={setReviewTarget}
              onViewReview={() => navigate("/my-reviews")}
              onConfirm={handleConfirm}
              onEdit={setEditTarget}
              onCancel={setCancelTarget}
            />
          ))}
        </Box>
      )}

      <ReviewDialog
        open={Boolean(reviewTarget)}
        hotelName={reviewTarget?.hotel?.name}
        isSubmitting={isSubmittingReview}
        onClose={() => setReviewTarget(null)}
        onSubmit={handleSubmitReview}
      />

      <EditReservationDialog
        open={Boolean(editTarget)}
        reservation={editTarget}
        isSubmitting={isUpdating}
        onClose={() => setEditTarget(null)}
        onSubmit={handleSubmitEdit}
      />

      <Dialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={reservationsStyles.cancelTitle}>
          <MdWarningAmber size={24} />
          Cancel reservation?
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to cancel your reservation at{" "}
            <strong>{cancelTarget?.hotel?.name}</strong>? This action cannot be
            undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={reservationsStyles.cancelActions}>
          <Button color="inherit" onClick={() => setCancelTarget(null)}>
            Keep reservation
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={confirmCancel}
            disabled={isCancelling}
          >
            {isCancelling ? "Cancelling..." : "Yes, cancel it"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Reservations;