export const ownerReservationsStyles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: 0.5,
  },
  title: {
    fontWeight: 700,
  },
  subtitle: {
    color: "text.secondary",
  },
  tabs: {
    borderBottom: "1px solid",
    borderColor: "divider",
    "& .MuiTab-root": {
      textTransform: "none",
      fontWeight: 600,
      minHeight: 48,
    },
  },
  badge: {
    "& .MuiBadge-badge": {
      right: -14,
      top: 4,
    },
  },
  tabLabel: {
    pr: 1.5,
  },
  list: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
    gap: 2.5,
  },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 1,
    py: 10,
    color: "text.secondary",
    "& svg": { color: "secondary.main", opacity: 0.7 },
  },
  emptyTitle: {
    fontWeight: 700,
    fontSize: "1.1rem",
    color: "text.primary",
  },
  emptyText: {
    fontSize: "0.9rem",
  },
};
