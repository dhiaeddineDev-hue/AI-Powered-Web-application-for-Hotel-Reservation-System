export const roomTypeFormDialogStyles = {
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
    "& > *": { flex: "1 1 140px" },
  },
  category: {
    minWidth: 160,
    textTransform: "capitalize",
  },
  sectionTitle: {
    fontWeight: 700,
    fontSize: "0.95rem",
  },
  bedsHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    mb: 1,
  },
  bedsList: {
    display: "flex",
    flexDirection: "column",
    gap: 1.5,
  },
  bedRow: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  bedType: {
    flex: 1,
  },
  bedCount: {
    width: 110,
    flexShrink: 0,
  },
  emptyBeds: {
    fontSize: "0.85rem",
    color: "text.secondary",
    fontStyle: "italic",
  },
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
