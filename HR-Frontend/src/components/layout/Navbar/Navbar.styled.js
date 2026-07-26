import { styled } from "@mui/material/styles";
import { Typography, Button } from "@mui/material";

export const BrandName = styled(Typography)(({ theme }) => ({
  fontWeight: 700,
  letterSpacing: "-0.5px",
  color: theme.palette.primary.main,
  background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
}));

export const NavLinkButton = styled(Button)(({ theme, active }) => ({
  color: active ? theme.palette.secondary.main : theme.palette.text.primary,
  fontWeight: active ? 600 : 500,
  position: "relative",
  "&::after": {
    content: '""',
    position: "absolute",
    bottom: 4,
    left: "50%",
    transform: "translateX(-50%)",
    width: active ? "60%" : "0%",
    height: 2,
    borderRadius: 2,
    backgroundColor: theme.palette.secondary.main,
    transition: "width 0.25s ease",
  },
  "&:hover::after": {
    width: "60%",
  },
}));
