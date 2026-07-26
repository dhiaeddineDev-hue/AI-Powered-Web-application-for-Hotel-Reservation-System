export const reviewsListStyles = {
  list: {
    mt: 2,
  },
  heading: {
    fontWeight: 700,
    mb: 2,
  },
  card: {
    mb: 1,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  avatar: {
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
    width: 44,
    height: 44,
    fontWeight: 600,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  guestName: {
    fontWeight: 600,
    fontSize: "0.95rem",
  },
  guestLocation: {
    fontSize: "0.8rem",
    color: "text.secondary",
  },
  headerRight: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: 0.5,
  },
  categoriesBadge: (color) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 0.4,
    px: 1,
    py: 0.4,
    borderRadius: 1.5,
    color: "#fff",
    backgroundColor: color,
    cursor: "default",
  }),
  categoriesScore: {
    fontSize: "0.85rem",
    fontWeight: 700,
  },
  date: {
    fontSize: "0.75rem",
    color: "text.secondary",
  },
  reservationRow: {
    display: "flex",
    justifySelf: "flex-start",
    flexWrap: "wrap",
    gap: 3,
    mt: 1.5,
    px: 1.5,
    py: 1,
    borderRadius: 2,
    bgcolor: "action.hover",
  },
  reservationItem: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color: "text.secondary",
    "& svg": { color: "secondary.main" },
  },
  reservationText: {
    fontSize: "0.8rem",
  },
  sentimentRow: {
    mt: 1.5,
  },
  comment: {
    mt: 1.5,
    color: "text.primary",
    lineHeight: 1.6,
  },
  divider: {
    mt: 2.5,
  },
  moreWrap: {
    display: "flex",
    justifyContent: "center",
    mt: 2,
  },
  empty: {
    py: 3,
  },
  ratingsPopover: {
    p: 2,
    width: 280,
    borderRadius: 2.5,
    boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
  },
  ratingsContent: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 1,
  },
  tooltipInner: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    fontWeight: 600,
  },
  starRow: {
    display: "inline-flex",
    alignItems: "center",
  },
  stars: {
    color: "#C9A24B",
    "& .MuiRating-iconEmpty": { color: "#C9A24B" },
  },
  popoverTitle: {
    fontWeight: 700,
    fontSize: "0.9rem",
    mb: 1.5,
  },
  popoverRow: {
    mb: 1.1,
    "&:last-of-type": { mb: 0 },
  },
  popoverRowHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    mb: 0.4,
  },
  popoverLabel: {
    fontSize: "0.8rem",
    fontWeight: 500,
  },
  popoverScore: {
    fontSize: "0.8rem",
    fontWeight: 700,
  },
  popoverBar: (color) => ({
    height: 6,
    borderRadius: 3,
    bgcolor: "action.hover",
    "& .MuiLinearProgress-bar": {
      backgroundColor: color,
      borderRadius: 3,
    },
  }),
};
