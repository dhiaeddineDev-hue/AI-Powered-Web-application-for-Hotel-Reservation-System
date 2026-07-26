import { createTheme } from "@mui/material/styles";
import { lightPalette, darkPalette } from "@/theme/palette";

const buildTypography = () => ({
  fontFamily: "'Poppins', 'Segoe UI', sans-serif",
  h1: { fontWeight: 700, fontSize: "2.75rem", letterSpacing: "-0.5px" },
  h2: { fontWeight: 700, fontSize: "2.25rem", letterSpacing: "-0.5px" },
  h3: { fontWeight: 600, fontSize: "1.75rem" },
  h4: { fontWeight: 600, fontSize: "1.4rem" },
  h5: { fontWeight: 600, fontSize: "1.15rem" },
  h6: { fontWeight: 600, fontSize: "1rem" },
  subtitle1: { fontWeight: 500 },
  subtitle2: { fontWeight: 500 },
  button: { fontWeight: 600, textTransform: "none", letterSpacing: "0.2px" },
  body1: { fontWeight: 400, lineHeight: 1.7 },
  body2: { fontWeight: 400, lineHeight: 1.6 },
});

const buildComponents = (mode) => ({
  MuiCssBaseline: {
    styleOverrides: {
      body: { scrollBehavior: "smooth" },
    },
  },
  MuiButton: {
    defaultProps: { disableElevation: true },
    styleOverrides: {
      root: { borderRadius: 12, padding: "8px 20px" },
      containedPrimary: { boxShadow: "0 6px 18px rgba(11, 31, 58, 0.18)" },
    },
  },
  MuiPaper: {
    styleOverrides: {
      rounded: { borderRadius: 16 },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 18,
        boxShadow:
          mode === "light"
            ? "0 10px 30px rgba(11, 31, 58, 0.08)"
            : "0 10px 30px rgba(0, 0, 0, 0.45)",
      },
    },
  },
  MuiTextField: {
    defaultProps: { variant: "outlined", size: "medium" },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: { borderRadius: 12 },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: { borderRadius: 8, fontWeight: 500 },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: { borderRadius: 20, padding: 4 },
    },
  },
  MuiAppBar: {
    defaultProps: { elevation: 0 },
  },
});

const buildShape = () => ({ borderRadius: 12 });

export const createAppTheme = (mode = "light") =>
  createTheme({
    palette: mode === "dark" ? darkPalette : lightPalette,
    typography: buildTypography(),
    shape: buildShape(),
    components: buildComponents(mode),
  });
