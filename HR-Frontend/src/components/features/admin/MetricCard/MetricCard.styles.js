export const metricCardStyles = {
  card: (highlight, accent) => ({
    p: 2,
    borderRadius: 2.5,
    border: "1px solid",
    borderColor: highlight ? accent || "secondary.main" : "divider",
    bgcolor: highlight ? `${accent || "#C9A24B"}0F` : "background.paper",
    display: "flex",
    flexDirection: "column",
    gap: 0.75,
    height: "100%",
  }),
  labelRow: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
  },
  label: {
    fontSize: "0.78rem",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    fontWeight: 600,
  },
  infoIcon: {
    display: "flex",
    color: "text.disabled",
    cursor: "help",
  },
  value: (accent) => ({
    fontWeight: 700,
    fontSize: "1.6rem",
    lineHeight: 1.1,
    color: accent || "text.primary",
  }),
};
