export const sentimentBadgeStyles = {
  badge: (color) => ({
    display: "inline-flex",
    alignItems: "center",
    gap: 0.75,
    px: 1.25,
    py: 0.5,
    borderRadius: 999,
    cursor: "default",
    border: "1px solid",
    borderColor: `${color}55`,
    backgroundColor: `${color}14`,
    color: color,
  }),
  emoji: {
    fontSize: "1rem",
    lineHeight: 1,
  },
  label: {
    fontSize: "0.8rem",
    fontWeight: 600,
  },
  score: {
    fontSize: "0.8rem",
    fontWeight: 700,
  },
  popover: {
    p: 2,
    width: 260,
    borderRadius: 2.5,
    boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
  },
  popoverTitle: {
    fontWeight: 700,
    fontSize: "0.9rem",
    mb: 1.5,
  },
  popoverRow: {
    mb: 1.25,
    "&:last-of-type": { mb: 0 },
  },
  popoverRowHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    mb: 0.5,
  },
  popoverLabel: {
    fontSize: "0.82rem",
    fontWeight: 500,
  },
  popoverScore: {
    fontSize: "0.82rem",
    fontWeight: 700,
  },
  popoverBar: (color) => ({
    height: 6,
    borderRadius: 3,
    bgcolor: "action.hover",
    "& .MuiLinearProgress-bar": {
      backgroundColor: color,
      borderRadius: 3,
    },
  }),
};
