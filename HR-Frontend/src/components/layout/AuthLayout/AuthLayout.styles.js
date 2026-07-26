export const authLayoutStyles = {
  root: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    bgcolor: "background.default",
    position: "relative",
    overflow: "hidden",
  },
  topBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    px: { xs: 2, sm: 4 },
    py: 2,
    zIndex: 2,
  },
  back: {
    color: "text.secondary",
  },
  topLogo: {
    cursor: "pointer",
    display: { xs: "none", sm: "block" },
  },
  content: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    px: 2,
    py: 4,
    zIndex: 1,
  },
};
