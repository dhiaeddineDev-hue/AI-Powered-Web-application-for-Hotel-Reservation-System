import { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Box, Container, Grid, Alert, Skeleton, Fade } from "@mui/material";
import {
  getHotel,
  selectSelectedHotel,
  selectSearchCriteria,
} from "@/features/HotelSlice";
import { getRoomType, selectSelectedRoomType } from "@/features/RoomTypeSlice";
import {
  createReservation,
  selectReservationError,
  selectReservationLoading,
} from "@/features/ReservationSlice";
import {
  createPayment,
  confirmPayment,
  selectPaymentError,
} from "@/features/PaymentSlice";
import { selectAuthUser } from "@/features/AuthSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { calcNights, calcTotal } from "@/utils/bookingCalc";
import BookingStepper from "@/components/features/booking/BookingStepper/BookingStepper";
import BookingSummary from "@/components/features/booking/BookingSummary/BookingSummary";
import GuestInfoStep from "@/components/features/booking/GuestInfoStep/GuestInfoStep";
import PaymentStep from "@/components/features/booking/PaymentStep/PaymentStep";
import ConfirmationStep from "@/components/features/booking/ConfirmationStep/ConfirmationStep";
import { bookingStyles } from "@/components/pages/Booking/Booking.styles";

const resolvePersonal = (user) => {
  if (!user) return {};
  const layers = [
    user,
    user.user,
    user.data,
    user.moreData,
    user.moreData?.user,
    user.guest,
    user.guest?.user,
  ].filter(Boolean);
  const get = (key) => {
    for (const layer of layers) {
      if (layer[key] !== undefined && layer[key] !== null && layer[key] !== "")
        return layer[key];
    }
    return "";
  };
  return {
    firstName: get("firstName"),
    lastName: get("lastName"),
    email: get("email"),
    country: get("country"),
    phoneNumber: get("phoneNumber"),
  };
};

const Booking = () => {
  const { hotelId, roomTypeId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();

  const hotel = useSelector(selectSelectedHotel);
  const roomType = useSelector(selectSelectedRoomType);
  const criteria = useSelector(selectSearchCriteria);
  const user = useSelector(selectAuthUser);
  const reservationError = useSelector(selectReservationError);
  const paymentError = useSelector(selectPaymentError);
  const isCreating = useSelector(
    selectReservationLoading("reservations/createReservation"),
  );

  const [activeStep, setActiveStep] = useState(0);
  const [isForWork, setIsForWork] = useState(false);
  const [method, setMethod] = useState("card");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!hotel || hotel._id !== hotelId) dispatch(getHotel(hotelId));
    dispatch(getRoomType({ hotelId, roomTypeId }));
  }, [dispatch, hotelId, roomTypeId, hotel]);

  useEffect(() => {
    if (reservationError) snackbar.error(reservationError);
  }, [reservationError, snackbar]);

  useEffect(() => {
    if (paymentError) snackbar.error(paymentError);
  }, [paymentError, snackbar]);

  const personal = useMemo(() => resolvePersonal(user), [user]);
  const pricePerNight = roomType?.basePrice ?? 0;
  const nights = useMemo(
    () => calcNights(criteria?.checkIn, criteria?.checkOut),
    [criteria],
  );
  const total = useMemo(
    () => calcTotal(pricePerNight, nights, criteria?.numberOfRooms),
    [pricePerNight, nights, criteria],
  );

  const buildReservationData = () => ({
    roomType: roomTypeId,
    checkInDate: new Date(criteria.checkIn).toLocaleDateString("en-CA"),
    checkOutDate: new Date(criteria.checkOut).toLocaleDateString("en-CA"),
    adults: criteria.adults,
    children: criteria.children,
    numberOfRooms: criteria.numberOfRooms,
    isForWork,
  });

  const finalize = async (confirmNow) => {
    setIsSubmitting(true);
    try {
      const reservationRes = await dispatch(
        createReservation(buildReservationData()),
      ).unwrap();
      const reservId = reservationRes.reservation?._id || reservationRes._id;

      const paymentRes = await dispatch(
        createPayment({ reservId, method }),
      ).unwrap();
      const paymentId = paymentRes.payment?._id || paymentRes._id;

      if (confirmNow) {
        await dispatch(confirmPayment(paymentId)).unwrap();
        setResult({
          status: "confirmed",
          paymentStatus: method === "card" ? "paid" : "unpaid",
        });
      } else {
        setResult({ status: "pending", paymentStatus: "unpaid" });
      }
      setActiveStep(2);
    } catch {
      // errors surfaced via snackbar effects
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!criteria) {
    return (
      <Container maxWidth="md" sx={bookingStyles.page}>
        <Alert severity="warning" sx={bookingStyles.alert}>
          Please start a search and select your dates before booking.
        </Alert>
      </Container>
    );
  }

  if (!roomType) {
    return (
      <Container maxWidth="lg" sx={bookingStyles.page}>
        <Skeleton variant="text" width="50%" height={40} sx={{ mx: "auto" }} />
        <Skeleton
          variant="rounded"
          height={360}
          sx={{ mt: 3, borderRadius: 3 }}
        />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={bookingStyles.page}>
      <BookingStepper activeStep={activeStep} />

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: result ? 12 : 7.5 }}>
          <Fade in timeout={400} key={activeStep}>
            <Box sx={bookingStyles.stepFade}>
              {activeStep === 0 ? (
                <GuestInfoStep
                  personal={personal}
                  isForWork={isForWork}
                  onToggleWork={setIsForWork}
                  onNext={() => setActiveStep(1)}
                />
              ) : null}

              {activeStep === 1 ? (
                <PaymentStep
                  method={method}
                  onSelectMethod={setMethod}
                  onBack={() => setActiveStep(0)}
                  onNext={() => setActiveStep(2)}
                />
              ) : null}

              {activeStep === 2 ? (
                <ConfirmationStep
                  method={method}
                  isSubmitting={isSubmitting || isCreating}
                  result={result}
                  onConfirmNow={() => finalize(true)}
                  onConfirmLater={() => finalize(false)}
                  onBack={() => setActiveStep(1)}
                  onGoReservations={() => navigate("/reservations")}
                  onGoHome={() => navigate("/")}
                />
              ) : null}
            </Box>
          </Fade>
        </Grid>

        {!result ? (
          <Grid size={{ xs: 12, md: 4.5 }}>
            <BookingSummary
              hotelName={hotel?.name}
              roomTypeName={roomType?.name}
              criteria={criteria}
              nights={nights}
              pricePerNight={pricePerNight}
              total={total}
            />
          </Grid>
        ) : null}
      </Grid>
    </Container>
  );
};

export default Booking;
