export const reviewDialogStyles = {
  paper: {
    borderRadius: 3,
  },
  title: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 1,
  },
  titleText: {
    fontWeight: 700,
    fontSize: "1.2rem",
  },
  titleSub: {
    fontSize: "0.88rem",
    color: "text.secondary",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
  },
  starSection: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 1,
    py: 1,
  },
  starLabel: {
    fontWeight: 600,
  },
  rating: {
    color: "#C9A24B",
    fontSize: "2.4rem",
  },
  comment: {
    "& .MuiOutlinedInput-root": { borderRadius: 2 },
  },
  slidersSection: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  slidersTitle: {
    fontWeight: 700,
    fontSize: "0.95rem",
  },
  sliderRow: {
    px: 0.5,
  },
  sliderHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "baseline",
    mb: -0.5,
  },
  sliderLabel: {
    fontSize: "0.9rem",
    fontWeight: 500,
  },
  sliderValue: {
    fontSize: "0.9rem",
    fontWeight: 700,
    color: "secondary.main",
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
