import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

export const LockBadge = styled(Box)(({ theme }) => ({
  width: 64,
  height: 64,
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: theme.palette.secondary.contrastText,
  backgroundColor: theme.palette.secondary.main,
  boxShadow: `0 8px 24px ${theme.palette.secondary.main}55`,
  marginBottom: theme.spacing(1),
}));
