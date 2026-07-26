export const createHotelDialogStyles = {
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
  ownerOption: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  ownerAvatar: {
    width: 32,
    height: 32,
    fontSize: "0.9rem",
    fontWeight: 700,
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
  },
  ownerName: {
    fontWeight: 600,
    fontSize: "0.92rem",
    lineHeight: 1.2,
  },
  ownerEmail: {
    fontSize: "0.78rem",
    color: "text.secondary",
  },
  row: {
    display: "flex",
    gap: 2,
    flexWrap: "wrap",
    "& > *": { flex: "1 1 180px", minWidth: 0 },
  },
  warning: {
    color: "error.main",
    fontSize: "0.85rem",
    fontWeight: 600,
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
