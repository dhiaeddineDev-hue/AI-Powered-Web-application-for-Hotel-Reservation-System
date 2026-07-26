export const bookingStyles = {
  page: {
    pt: 4,
    pb: 8,
  },
  alert: {
    mt: 4,
  },
  stepFade: {
    "@keyframes bookingStepIn": {
      from: { opacity: 0, transform: "translateY(12px)" },
      to: { opacity: 1, transform: "translateY(0)" },
    },
    animation: "bookingStepIn 0.4s ease",
  },
};
