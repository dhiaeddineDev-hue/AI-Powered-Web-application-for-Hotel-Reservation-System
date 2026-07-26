export const adminHomeStyles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 2,
    flexWrap: "wrap",
  },
  title: {
    fontWeight: 700,
  },
  subtitle: {
    color: "text.secondary",
  },
  rangeToggle: {
    "& .MuiToggleButton-root": {
      textTransform: "none",
      fontWeight: 600,
      px: 1.75,
      borderColor: "divider",
      "&.Mui-selected": {
        bgcolor: "primary.main",
        color: "#fff",
        "&:hover": { bgcolor: "primary.dark" },
      },
    },
  },
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr 1fr",
      sm: "repeat(3, 1fr)",
      md: "repeat(4, 1fr)",
    },
    gap: 2,
  },
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
    gap: 2.5,
  },
  wide: {
    gridColumn: { xs: "auto", md: "1 / -1" },
    minWidth: 0,
  },
  reportsGrid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", xl: "repeat(2, minmax(0, 1fr))" },
    gap: 2.5,
  },
  chartArea: {
    width: "100%",
    "& .MuiAreaElement-root": {
      fill: "rgba(26,135,84,0.12)",
    },
  },
  chartFull: {
    width: "100%",
    overflow: "visible",
  },
};
