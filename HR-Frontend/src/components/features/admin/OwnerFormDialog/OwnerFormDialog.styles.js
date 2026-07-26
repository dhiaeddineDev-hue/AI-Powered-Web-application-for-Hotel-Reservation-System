export const ownerFormDialogStyles = {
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
  avatarRow: {
    display: "flex",
    alignItems: "center",
    gap: 2,
  },
  avatarWrap: {
    position: "relative",
    flexShrink: 0,
  },
  avatar: {
    width: 72,
    height: 72,
    fontSize: "1.8rem",
    fontWeight: 700,
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
  },
  cameraBtn: {
    position: "absolute",
    right: -4,
    bottom: -4,
    bgcolor: "primary.main",
    color: "#fff",
    width: 30,
    height: 30,
    border: "2px solid",
    borderColor: "background.paper",
    "&:hover": { bgcolor: "primary.dark" },
  },
  avatarHint: {
    fontSize: "0.85rem",
    color: "text.secondary",
  },
  row: {
    display: "flex",
    gap: 2,
    flexWrap: "wrap",
    "& > *": { flex: "1 1 180px" },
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
