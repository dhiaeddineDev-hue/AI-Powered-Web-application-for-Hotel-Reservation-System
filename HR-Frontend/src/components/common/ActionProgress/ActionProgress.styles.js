export const actionProgressStyles = {
  inline: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 1.5,
    py: 2,
  },
  inlineLabel: {
    color: "text.secondary",
  },
  backdrop: {
    color: "#fff",
    zIndex: (theme) => theme.zIndex.modal + 1,
    backdropFilter: "blur(3px)",
    backgroundColor: "rgba(11, 31, 58, 0.45)",
  },
  overlayContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
  },
  overlayLabel: {
    fontWeight: 500,
  },
};
