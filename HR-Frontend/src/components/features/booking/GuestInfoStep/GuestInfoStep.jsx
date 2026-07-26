import {
  Box,
  Typography,
  TextField,
  FormControlLabel,
  Switch,
  Button,
} from "@mui/material";
import { MdWork } from "react-icons/md";
import { guestInfoStepStyles } from "@/components/features/booking/GuestInfoStep/GuestInfoStep.styles";

const ReadOnlyField = ({ label, value }) => (
  <TextField
    label={label}
    value={value || "—"}
    fullWidth
    variant="filled"
    slotProps={{ input: { readOnly: true } }}
    sx={guestInfoStepStyles.field}
  />
);

const GuestInfoStep = ({ personal, isForWork, onToggleWork, onNext }) => {
  return (
    <Box sx={guestInfoStepStyles.wrap}>
      <Typography variant="h6" sx={guestInfoStepStyles.title}>
        Your information
      </Typography>
      <Typography sx={guestInfoStepStyles.subtitle}>
        These details come from your account and will be used for this booking.
      </Typography>

      <Box sx={guestInfoStepStyles.grid}>
        <ReadOnlyField label="First name" value={personal.firstName} />
        <ReadOnlyField label="Last name" value={personal.lastName} />
        <ReadOnlyField label="Email" value={personal.email} />
        <ReadOnlyField label="Country" value={personal.country} />
        <ReadOnlyField label="Phone number" value={personal.phoneNumber} />
      </Box>

      <Box sx={guestInfoStepStyles.workRow}>
        <Box sx={guestInfoStepStyles.workLabel}>
          <MdWork size={22} />
          <Box>
            <Typography sx={guestInfoStepStyles.workTitle}>
              Are you travelling for work?
            </Typography>
            <Typography sx={guestInfoStepStyles.workHint}>
              Let the hotel know if this is a business trip.
            </Typography>
          </Box>
        </Box>
        <FormControlLabel
          control={
            <Switch
              checked={isForWork}
              onChange={(event) => onToggleWork(event.target.checked)}
              color="secondary"
            />
          }
          label={isForWork ? "Yes" : "No"}
          labelPlacement="start"
        />
      </Box>

      <Box sx={guestInfoStepStyles.actions}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={onNext}
        >
          Continue to payment
        </Button>
      </Box>
    </Box>
  );
};

export default GuestInfoStep;
