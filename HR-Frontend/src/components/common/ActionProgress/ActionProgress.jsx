import { Box, CircularProgress, Typography, Backdrop } from "@mui/material";
import { actionProgressStyles } from "@/components/common/ActionProgress/ActionProgress.styles";

const ActionProgress = ({
  open = true,
  label,
  variant = "overlay",
  size = 44,
}) => {
  if (variant === "inline") {
    return (
      <Box sx={actionProgressStyles.inline}>
        <CircularProgress size={size} thickness={4} color="secondary" />
        {label ? (
          <Typography variant="body2" sx={actionProgressStyles.inlineLabel}>
            {label}
          </Typography>
        ) : null}
      </Box>
    );
  }

  return (
    <Backdrop open={open} sx={actionProgressStyles.backdrop}>
      <Box sx={actionProgressStyles.overlayContent}>
        <CircularProgress size={size} thickness={4} color="secondary" />
        {label ? (
          <Typography
            variant="subtitle1"
            sx={actionProgressStyles.overlayLabel}
          >
            {label}
          </Typography>
        ) : null}
      </Box>
    </Backdrop>
  );
};

export default ActionProgress;
