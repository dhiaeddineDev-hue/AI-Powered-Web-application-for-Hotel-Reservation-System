export const editHotelDialogStyles = {
  paper: {
    borderRadius: 3,
  },
  title: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleText: {
    fontWeight: 700,
    fontSize: "1.15rem",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  row: {
    display: "flex",
    gap: 2,
    flexWrap: "wrap",
    "& > *": { flex: "1 1 180px" },
  },
  facilitiesTitle: {
    fontWeight: 700,
    fontSize: "0.95rem",
    mb: 1.5,
  },
  facilitiesGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 1,
  },
  facilityChip: (active) => ({
    cursor: "pointer",
    fontWeight: 500,
    border: "1px solid",
    borderColor: active ? "secondary.main" : "divider",
    bgcolor: active ? "rgba(201,162,75,0.14)" : "transparent",
    color: active ? "secondary.main" : "text.primary",
    "& .MuiChip-icon": { color: active ? "secondary.main" : "text.secondary" },
    "&:hover": {
      bgcolor: active ? "rgba(201,162,75,0.20)" : "action.hover",
    },
  }),
  actions: {
    px: 3,
    py: 2,
  },
  submitBtn: {
    minWidth: 140,
    "&.Mui-disabled": {
      bgcolor: "primary.main",
      color: "#fff",
      opacity: 0.7,
    },
  },
};
