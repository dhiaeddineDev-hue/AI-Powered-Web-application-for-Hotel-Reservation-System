import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

export const ScoreBadge = styled(Box)({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 48,
  height: 44,
  padding: "0 10px",
  borderRadius: 10,
  color: "#fff",
  fontWeight: 700,
  fontSize: "1.25rem",
  flexShrink: 0,
});
