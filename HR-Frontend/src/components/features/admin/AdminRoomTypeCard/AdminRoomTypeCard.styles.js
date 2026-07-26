export const adminRoomTypeCardStyles = {
  card: {
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 3,
    p: 2.5,
    bgcolor: "background.paper",
    display: "flex",
    flexDirection: "column",
    gap: 1.5,
    height: "100%",
    transition: "box-shadow 0.2s ease",
    "&:hover": { boxShadow: "0 8px 24px rgba(0,0,0,0.08)" },
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    flexWrap: "wrap",
  },
  name: {
    fontWeight: 700,
    fontSize: "1.1rem",
  },
  categoryChip: {
    textTransform: "capitalize",
    fontWeight: 600,
    bgcolor: "action.hover",
  },
  metaRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: 2,
  },
  metaItem: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color: "text.secondary",
    "& svg": { color: "secondary.main" },
  },
  metaText: {
    fontSize: "0.85rem",
    textTransform: "capitalize",
  },
  facilities: {
    display: "flex",
    flexWrap: "wrap",
    gap: 0.75,
  },
  facilityChip: {
    "& .MuiChip-icon": { color: "secondary.main" },
  },
  spacer: {
    flex: 1,
  },
  divider: {
    my: 0.5,
  },
  priceRow: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 2,
  },
  priceLabel: {
    fontSize: "0.75rem",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  priceValue: {
    fontWeight: 700,
    fontSize: "1.5rem",
    color: "text.primary",
  },
  perNight: {
    fontSize: "0.85rem",
    fontWeight: 400,
    color: "text.secondary",
  },
};
