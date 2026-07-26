export const reservationsStyles = {
  page: {
    pt: 4,
    pb: 8,
  },
  title: {
    fontWeight: 700,
    mb: 2,
  },
  tabsWrap: {
    borderBottom: "1px solid",
    borderColor: "divider",
    mb: 3,
  },
  tab: {
    textTransform: "none",
    fontWeight: 600,
    minHeight: 48,
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  empty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 1,
    py: 10,
    textAlign: "center",
    color: "text.secondary",
  },
  emptyTitle: {
    fontWeight: 700,
    color: "text.primary",
  },
  cancelTitle: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    fontWeight: 700,
    "& svg": { color: "error.main" },
  },
  cancelActions: {
    px: 3,
    py: 2,
  },
};
