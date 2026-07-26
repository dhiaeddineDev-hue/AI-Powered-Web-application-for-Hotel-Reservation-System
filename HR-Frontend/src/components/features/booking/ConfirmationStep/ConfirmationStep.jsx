import { Box, Typography, Button, Chip } from "@mui/material";
import { MdCheckCircle, MdSchedule, MdInfoOutline } from "react-icons/md";
import { confirmationStepStyles } from "@/components/features/booking/ConfirmationStep/ConfirmationStep.styles";

const ConfirmationStep = ({
  method,
  isSubmitting,
  result,
  onConfirmNow,
  onConfirmLater,
  onBack,
  onGoReservations,
  onGoHome,
}) => {
  if (result) {
    const confirmed = result.status === "confirmed";
    const paid = result.paymentStatus === "paid";
    return (
      <Box sx={confirmationStepStyles.wrap}>
        <Box sx={confirmationStepStyles.successIcon(confirmed)}>
          {confirmed ? <MdCheckCircle size={56} /> : <MdSchedule size={56} />}
        </Box>
        <Typography variant="h5" sx={confirmationStepStyles.successTitle}>
          {confirmed
            ? "Your booking is confirmed!"
            : "Your booking is reserved"}
        </Typography>
        <Box sx={confirmationStepStyles.statusChips}>
          <Chip
            label={`Reservation: ${confirmed ? "Confirmed" : "Pending"}`}
            color={confirmed ? "success" : "warning"}
            variant="outlined"
          />
          <Chip
            label={`Payment: ${paid ? "Paid" : "Unpaid"}`}
            color={paid ? "success" : "default"}
            variant="outlined"
          />
        </Box>
        <Typography sx={confirmationStepStyles.successText}>
          {confirmed
            ? paid
              ? "Your payment has been received. A confirmation is saved to your reservations. Enjoy your stay!"
              : "Your reservation is confirmed. You'll pay at the property on arrival — the hotel will mark it as paid then."
            : "Your room is held with a pending status. You can confirm it later from your reservations."}
        </Typography>
        <Box sx={confirmationStepStyles.successActions}>
          <Button
            variant="contained"
            color="primary"
            onClick={onGoReservations}
          >
            View my reservations
          </Button>
          <Button variant="outlined" color="secondary" onClick={onGoHome}>
            Back to home
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={confirmationStepStyles.wrap}>
      <Typography variant="h6" sx={confirmationStepStyles.title}>
        Review and confirm
      </Typography>
      <Typography sx={confirmationStepStyles.subtitle}>
        You're almost done. Confirm now to secure your booking, or save it for
        later.
      </Typography>

      <Box sx={confirmationStepStyles.infoBox}>
        <MdInfoOutline size={20} />
        <Typography sx={confirmationStepStyles.infoText}>
          {method === "card"
            ? "Confirming now will mark your reservation as confirmed and your payment as paid."
            : "Confirming now reserves your room. Payment stays unpaid until you pay at the property on arrival."}
        </Typography>
      </Box>

      <Box sx={confirmationStepStyles.choiceActions}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          disabled={isSubmitting}
          onClick={onConfirmNow}
          fullWidth
        >
          {isSubmitting ? "Processing..." : "Confirm booking now"}
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          size="large"
          disabled={isSubmitting}
          onClick={onConfirmLater}
          fullWidth
        >
          Save and confirm later
        </Button>
      </Box>

      <Box sx={confirmationStepStyles.backRow}>
        <Button
          variant="text"
          color="inherit"
          onClick={onBack}
          disabled={isSubmitting}
        >
          Back
        </Button>
      </Box>
    </Box>
  );
};

export default ConfirmationStep;
