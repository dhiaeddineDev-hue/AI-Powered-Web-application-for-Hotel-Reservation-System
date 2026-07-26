export const favoritesStyles = {
  page: {
    pt: 4,
    pb: 8,
  },
  title: {
    fontWeight: 700,
    mb: 3,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: {
      xs: "1fr",
      sm: "repeat(2, 1fr)",
      md: "repeat(3, 1fr)",
    },
    gap: 3,
    justifyItems: "center",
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
};
