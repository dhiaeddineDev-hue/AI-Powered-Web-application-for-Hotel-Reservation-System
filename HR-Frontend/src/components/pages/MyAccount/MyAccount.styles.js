export const myAccountStyles = {
  page: {
    pt: 4,
    pb: 8,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 2.5,
    flexWrap: "wrap",
  },
  avatarWrap: {
    position: "relative",
    flexShrink: 0,
  },
  avatar: {
    width: 96,
    height: 96,
    fontSize: "2.2rem",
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
    width: 34,
    height: 34,
    border: "2px solid",
    borderColor: "background.paper",
    "&:hover": { bgcolor: "primary.dark" },
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    fontWeight: 700,
  },
  username: {
    color: "text.secondary",
    fontSize: "0.92rem",
  },
  editBtn: {
    flexShrink: 0,
  },
  divider: {
    my: 3,
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
    gap: 2.5,
  },
  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    p: 2,
    borderRadius: 2,
    border: "1px solid",
    borderColor: "divider",
  },
  infoIcon: {
    color: "secondary.main",
    display: "flex",
    flexShrink: 0,
  },
  infoLabel: {
    fontSize: "0.72rem",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  infoValue: {
    fontWeight: 600,
    fontSize: "0.95rem",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: 2.5,
  },
  formRow: {
    display: "flex",
    gap: 2,
    flexWrap: "wrap",
    "& > *": { flex: "1 1 200px", minWidth: 0 },
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 1,
    mt: 1,
  },
  saveBtn: {
    minWidth: 150,
    "&.Mui-disabled": {
      bgcolor: "primary.main",
      color: "#fff",
      opacity: 0.7,
    },
  },
};
