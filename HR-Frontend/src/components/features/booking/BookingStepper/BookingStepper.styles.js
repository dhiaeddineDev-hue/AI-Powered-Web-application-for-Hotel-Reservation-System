const ACTIVE = "#1565C0";
const DONE = "#1565C0";

export const bookingStepperStyles = {
  wrap: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    maxWidth: 720,
    mx: "auto",
    mb: 4,
  },
  step: {
    position: "relative",
    flex: 1,
    display: "flex",
    justifyContent: "center",
  },
  connector: (filled) => ({
    position: "absolute",
    top: 16,
    right: "50%",
    width: "100%",
    height: 3,
    borderRadius: 2,
    backgroundColor: filled ? DONE : "divider",
    zIndex: 0,
  }),
  stepInner: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 1,
    textAlign: "center",
  },
  circle: (state) => ({
    width: 34,
    height: 34,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    fontSize: "0.9rem",
    border: "2px solid",
    ...(state === "done" && {
      backgroundColor: DONE,
      borderColor: DONE,
      color: "#fff",
    }),
    ...(state === "active" && {
      backgroundColor: ACTIVE,
      borderColor: ACTIVE,
      color: "#fff",
    }),
    ...(state === "idle" && {
      backgroundColor: "background.paper",
      borderColor: "divider",
      color: "text.secondary",
    }),
  }),
  label: (state) => ({
    fontSize: "0.85rem",
    fontWeight: state === "idle" ? 400 : 600,
    color:
      state === "idle"
        ? "text.secondary"
        : state === "active"
          ? ACTIVE
          : "text.primary",
    maxWidth: 130,
  }),
};
