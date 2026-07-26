export const accessCodeDialogStyles = {
  paper: {
    borderRadius: 3,
  },
  title: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleMain: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    "& svg": { color: "secondary.main" },
  },
  titleText: {
    fontWeight: 700,
    fontSize: "1.1rem",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    pt: 1,
  },
  hint: {
    fontSize: "0.88rem",
    color: "text.secondary",
    lineHeight: 1.6,
  },
  actions: {
    px: 3,
    py: 2,
  },
};
