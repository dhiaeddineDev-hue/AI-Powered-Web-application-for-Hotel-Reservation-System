export const hotelReviewsSummaryStyles = {
  section: {
    py: 2,
  },
  title: {
    fontWeight: 700,
    mb: 2.5,
  },
  starRatingConetent: {
    display: "inilne-flex",
    mb: 1,
  },
  tooltipInner: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    fontWeight: 600,
  },
  stars: {
    ml: "auto",
    display: "flex",
    alignItems: "center",

    fontSize: "1rem",
    cursor: "default",
  },
  overallRow: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    mb: 3,
  },
  overallLabel: {
    fontWeight: 700,
    fontSize: "1.1rem",
    lineHeight: 1.1,
  },
  reviewCount: {
    color: "text.secondary",
    fontSize: "0.88rem",
  },
  categoriesTitle: {
    fontWeight: 700,
    mb: 1.5,
  },
  categoriesGrid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" },
    columnGap: 4,
    rowGap: 2,
  },
  categoryItem: {
    minWidth: 0,
  },
  categoryHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    mb: 0.5,
  },
  categoryLabel: {
    fontWeight: 500,
    fontSize: "0.9rem",
  },
  categoryValue: {
    fontWeight: 700,
    fontSize: "0.9rem",
  },
  bar: (color) => ({
    height: 7,
    borderRadius: 4,
    bgcolor: "action.hover",
    "& .MuiLinearProgress-bar": {
      backgroundColor: color,
      borderRadius: 4,
    },
  }),
  empty: {
    py: 4,
  },
  emptyTitle: {
    fontWeight: 700,
    mb: 1,
  },
};
