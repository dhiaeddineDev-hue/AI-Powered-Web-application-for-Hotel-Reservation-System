export const userDetailsDialogStyles = {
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
    pt: 1,
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 2,
  },
  avatar: {
    width: 72,
    height: 72,
    fontSize: "1.8rem",
    fontWeight: 700,
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
  },
  name: {
    fontWeight: 700,
    fontSize: "1.2rem",
  },
  username: {
    fontSize: "0.85rem",
    color: "text.secondary",
    mb: 0.5,
  },
  typeChip: (type) => ({
    fontWeight: 700,
    fontSize: "0.7rem",
    bgcolor:
      type === "owner" ? "rgba(201,162,75,0.16)" : "rgba(46,111,149,0.14)",
    color: type === "owner" ? "#9A7B2E" : "#2E6F95",
  }),
  divider: {
    my: 2.5,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
    gap: 2.5,
  },
  row: {
    display: "flex",
    alignItems: "center",
    gap: 1.25,
  },
  rowIcon: {
    color: "secondary.main",
    display: "flex",
    flexShrink: 0,
  },
  rowLabel: {
    fontSize: "0.72rem",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  rowValue: {
    fontWeight: 600,
    fontSize: "0.92rem",
  },
};
