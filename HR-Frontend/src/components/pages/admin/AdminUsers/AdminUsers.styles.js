export const adminUsersStyles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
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
  controls: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
    flexWrap: "wrap",
    borderBottom: "1px solid",
    borderColor: "divider",
  },
  tabs: {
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
  search: {
    minWidth: 240,
    mb: 1,
    "& .MuiOutlinedInput-root": { borderRadius: 2 },
  },
  grid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(2, minmax(0, 1fr))",
      lg: "repeat(3, minmax(0, 1fr))",
    },
    gap: 2,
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
  deleteTitle: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    fontWeight: 700,
    "& svg": { color: "error.main" },
  },
  deleteActions: {
    px: 3,
    py: 2,
  },
};
