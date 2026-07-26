export const adminAiModelStyles = {
  page: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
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
    maxWidth: 640,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", lg: "repeat(2, minmax(0, 1fr))" },
    gap: 2.5,
    alignItems: "start",
  },
};
