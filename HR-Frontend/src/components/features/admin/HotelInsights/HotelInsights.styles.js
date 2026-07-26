export const hotelInsightsStyles = {
  wrap: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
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
    fontSize: "1.15rem",
  },
  subtitle: {
    color: "text.secondary",
    fontSize: "0.88rem",
  },
  select: {
    minWidth: 260,
    "& .MuiOutlinedInput-root": { borderRadius: 2 },
  },
  grid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
    gap: 2.5,
  },
  wide: {
    minWidth: 0,
  },
  chartFull: {
    width: "100%",
  },
};
