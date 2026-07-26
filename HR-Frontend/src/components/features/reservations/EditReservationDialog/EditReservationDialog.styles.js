export const editReservationDialogStyles = {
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
    "& > *": { flex: "1 1 120px" },
  },
  workRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    p: 1.5,
    borderRadius: 2,
    bgcolor: "action.hover",
  },
  workLabel: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    "& svg": { color: "secondary.main" },
  },
  warning: {
    color: "error.main",
    fontSize: "0.85rem",
  },
  actions: {
    px: 3,
    py: 2,
  },
  submitBtn: {
    minWidth: 150,
    "&.Mui-disabled": {
      bgcolor: "primary.main",
      color: "#fff",
      opacity: 0.6,
    },
  },
};
