export const ownerReservationCardStyles = {
  card: {
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 3,
    overflow: "hidden",
    bgcolor: "background.paper",
    transition: "box-shadow 0.2s ease",
    "&:hover": { boxShadow: "0 8px 26px rgba(0,0,0,0.10)" },
  },
  topBar: (color) => ({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    px: 2,
    py: 1.25,
    borderBottom: "1px solid",
    borderColor: "divider",
    borderLeft: "4px solid",
    borderLeftColor: color,
  }),
  statusChip: {
    fontWeight: 600,
  },
  paymentBadge: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color: "text.secondary",
  },
  paymentText: {
    fontSize: "0.82rem",
    fontWeight: 600,
  },
  method: {
    fontSize: "0.82rem",
    fontWeight: 400,
    color: "text.secondary",
  },
  body: {
    p: 2.5,
    display: "flex",
    flexDirection: "column",
    gap: 2,
  },
  guestHeader: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  avatar: {
    width: 48,
    height: 48,
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
    fontWeight: 700,
    flexShrink: 0,
  },
  guestInfo: {
    minWidth: 0,
    flex: 1,
  },
  guestName: {
    fontWeight: 700,
    fontSize: "1.05rem",
  },
  guestMeta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 1.5,
    mt: 0.25,
  },
  guestMetaItem: {
    display: "flex",
    alignItems: "center",
    gap: 0.4,
    color: "text.secondary",
    "& svg": { color: "secondary.main" },
  },
  guestMetaText: {
    fontSize: "0.8rem",
  },
  roomRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 1,
  },
  roomNameRow: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    "& svg": { color: "secondary.main" },
  },
  roomName: {
    fontWeight: 600,
  },
  beds: {
    display: "flex",
    flexWrap: "wrap",
    gap: 1.5,
  },
  bedItem: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color: "text.secondary",
    "& svg": { color: "secondary.main" },
  },
  bedText: {
    fontSize: "0.82rem",
    textTransform: "capitalize",
  },
  divider: {
    my: 0.5,
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: { xs: "1fr 1fr", sm: "repeat(3, 1fr)" },
    gap: 2,
  },
  detailItem: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  detailIcon: {
    color: "secondary.main",
    display: "flex",
    flexShrink: 0,
  },
  detailLabel: {
    fontSize: "0.72rem",
    color: "text.secondary",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  detailValue: {
    fontWeight: 600,
    fontSize: "0.9rem",
  },
  footer: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 2,
    pt: 1.5,
    borderTop: "1px solid",
    borderColor: "divider",
    flexWrap: "wrap",
  },
  priceBlock: {
    display: "flex",
    flexDirection: "column",
    gap: 0.25,
  },
  priceLine: {
    fontSize: "0.85rem",
    color: "text.secondary",
  },
  totalLine: {
    display: "flex",
    alignItems: "baseline",
    gap: 1,
  },
  totalLabel: {
    fontWeight: 600,
  },
  totalValue: {
    fontWeight: 700,
    fontSize: "1.4rem",
    color: "primary.main",
  },
  actions: {
    display: "flex",
    gap: 1,
    flexWrap: "wrap",
    justifyContent: "flex-end",
  },
  successBtn: {
    color: "#fff",
  },
};
