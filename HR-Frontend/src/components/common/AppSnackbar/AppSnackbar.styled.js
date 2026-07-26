import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

export const SnackbarAccent = styled(Box)(({ theme, severity }) => ({
  width: 4,
  alignSelf: "stretch",
  borderRadius: 4,
  backgroundColor: theme.palette[severity]?.main || theme.palette.info.main,
}));
