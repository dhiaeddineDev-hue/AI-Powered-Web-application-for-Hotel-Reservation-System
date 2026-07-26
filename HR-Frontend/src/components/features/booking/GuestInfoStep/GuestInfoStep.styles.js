export const guestInfoStepStyles = {
  wrap: {
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 3,
    p: { xs: 2.5, md: 3.5 },
    bgcolor: "background.paper",
  },
  title: {
    fontWeight: 700,
  },
  subtitle: {
    color: "text.secondary",
    fontSize: "0.9rem",
    mt: 0.5,
    mb: 3,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
    gap: 2,
  },
  field: {
    "& .MuiFilledInput-root": {
      borderRadius: 2,
    },
  },
  workRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
    mt: 3,
    p: 2,
    borderRadius: 2,
    bgcolor: "action.hover",
    flexWrap: "wrap",
  },
  workLabel: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    "& svg": { color: "secondary.main" },
  },
  workTitle: {
    fontWeight: 600,
  },
  workHint: {
    fontSize: "0.82rem",
    color: "text.secondary",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    mt: 3.5,
  },
};
