import { Box, Typography } from "@mui/material";
import { MdCheck } from "react-icons/md";
import { bookingStepperStyles } from "@/components/features/booking/BookingStepper/BookingStepper.styles";

const STEPS = [
  "Guest information",
  "Payment information",
  "Booking is confirmed!",
];

const BookingStepper = ({ activeStep }) => {
  return (
    <Box sx={bookingStepperStyles.wrap}>
      {STEPS.map((label, index) => {
        const isDone = index < activeStep;
        const isActive = index === activeStep;
        const state = isDone ? "done" : isActive ? "active" : "idle";
        return (
          <Box key={label} sx={bookingStepperStyles.step}>
            {index > 0 ? (
              <Box sx={bookingStepperStyles.connector(index <= activeStep)} />
            ) : null}
            <Box sx={bookingStepperStyles.stepInner}>
              <Box sx={bookingStepperStyles.circle(state)}>
                {isDone ? <MdCheck size={18} /> : index + 1}
              </Box>
              <Typography sx={bookingStepperStyles.label(state)}>
                {label}
              </Typography>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export default BookingStepper;
