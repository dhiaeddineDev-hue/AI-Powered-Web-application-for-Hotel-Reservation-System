import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

export const AuthPanel = styled(Box)(({ theme }) => ({
  width: "100%",
  maxWidth: 460,
  position: "relative",
  "&::before": {
    content: '""',
    position: "absolute",
    top: -120,
    right: -120,
    width: 280,
    height: 280,
    borderRadius: "50%",
    background:
      theme.palette.mode === "dark"
        ? "radial-gradient(circle, rgba(201,162,75,0.12), transparent 70%)"
        : "radial-gradient(circle, rgba(201,162,75,0.10), transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
  "&::after": {
    content: '""',
    position: "absolute",
    bottom: -140,
    left: -140,
    width: 320,
    height: 320,
    borderRadius: "50%",
    background:
      theme.palette.mode === "dark"
        ? "radial-gradient(circle, rgba(22,51,90,0.35), transparent 70%)"
        : "radial-gradient(circle, rgba(11,31,58,0.06), transparent 70%)",
    pointerEvents: "none",
    zIndex: 0,
  },
}));
