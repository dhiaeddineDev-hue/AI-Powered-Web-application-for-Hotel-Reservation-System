import { styled } from "@mui/material/styles";
import { Box } from "@mui/material";

export const CarouselTrack = styled(Box)({
  display: "flex",
  height: "100%",
  width: "100%",
  transition: "transform 0.45s cubic-bezier(0.4, 0, 0.2, 1)",
});

export const CarouselSlide = styled(Box)({
  flex: "0 0 100%",
  height: "100%",
  backgroundColor: "#e8eaed",
});

export const RatingBadge = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minWidth: 38,
  height: 32,
  padding: "0 8px",
  borderRadius: 8,
  color: "#fff",
  fontWeight: 700,
  fontSize: "0.95rem",
  flexShrink: 0,
}));

export const HotelNavButton = styled(Box)({});
