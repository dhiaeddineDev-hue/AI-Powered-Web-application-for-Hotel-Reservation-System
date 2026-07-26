const brand = {
  navy: "#0B1F3A",
  navyLight: "#16335A",
  gold: "#C9A24B",
  goldLight: "#E0C074",
  teal: "#1F8A8A",
};

export const lightPalette = {
  mode: "light",
  primary: {
    main: brand.navy,
    light: brand.navyLight,
    dark: "#06122A",
    contrastText: "#FFFFFF",
  },
  secondary: {
    main: brand.gold,
    light: brand.goldLight,
    dark: "#A07F2E",
    contrastText: "#0B1F3A",
  },
  info: {
    main: brand.teal,
    contrastText: "#FFFFFF",
  },
  success: { main: "#2E8B57", contrastText: "#FFFFFF" },
  warning: { main: "#D98E04", contrastText: "#FFFFFF" },
  error: { main: "#C0392B", contrastText: "#FFFFFF" },
  background: {
    default: "#F6F7FB",
    paper: "#FFFFFF",
  },
  text: {
    primary: "#0B1F3A",
    secondary: "#5A6478",
  },
  divider: "rgba(11, 31, 58, 0.10)",
};

export const darkPalette = {
  mode: "dark",
  primary: {
    main: brand.goldLight,
    light: "#EBD08C",
    dark: brand.gold,
    contrastText: "#0B1F3A",
  },
  secondary: {
    main: brand.teal,
    light: "#3AA8A8",
    dark: "#156868",
    contrastText: "#FFFFFF",
  },
  info: {
    main: "#5AB4D6",
    contrastText: "#0B1F3A",
  },
  success: { main: "#4FB477", contrastText: "#0B1F3A" },
  warning: { main: "#E8A93B", contrastText: "#0B1F3A" },
  error: { main: "#E5736A", contrastText: "#0B1F3A" },
  background: {
    default: "#0A1626",
    paper: "#0F2138",
  },
  text: {
    primary: "#EAF0F8",
    secondary: "#9FB0C6",
  },
  divider: "rgba(234, 240, 248, 0.12)",
};

export { brand };