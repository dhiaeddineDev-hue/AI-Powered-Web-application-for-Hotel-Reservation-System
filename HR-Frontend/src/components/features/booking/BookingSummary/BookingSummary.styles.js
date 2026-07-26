export const bookingSummaryStyles = {
  card: {
    border: "1px solid",
    borderColor: "divider",
    borderRadius: 3,
    p: 3,
    bgcolor: "background.paper",
    position: { md: "sticky" },
    top: { md: 90 },
  },
  title: {
    fontWeight: 700,
    fontSize: "1.1rem",
  },
  hotelName: {
    fontWeight: 600,
    mt: 1.5,
  },
  roomName: {
    color: "text.secondary",
    fontSize: "0.9rem",
  },
  divider: {
    my: 2,
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    mb: 1.25,
  },
  rowLabel: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    color: "text.secondary",
    "& svg": { color: "secondary.main" },
  },
  labelText: {
    fontSize: "0.88rem",
  },
  valueText: {
    fontSize: "0.88rem",
    fontWeight: 600,
    textAlign: "right",
  },
  priceRow: {
    mb: 1,
  },
  priceLabel: {
    fontSize: "0.88rem",
    color: "text.secondary",
  },
  totalRow: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    mt: 1,
  },
  totalLabel: {
    fontWeight: 700,
    fontSize: "1.05rem",
  },
  totalValue: {
    fontWeight: 700,
    fontSize: "1.5rem",
    color: "primary.main",
  },
};
