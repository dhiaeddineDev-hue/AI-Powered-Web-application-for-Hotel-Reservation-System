export const reservationsLogTableStyles = {
  wrap: {
    width: "100%",
    overflowX: "auto",
  },
  table: {
    "& .MuiTableCell-head": {
      fontWeight: 700,
      fontSize: "0.78rem",
      textTransform: "uppercase",
      letterSpacing: 0.4,
      color: "text.secondary",
      borderColor: "divider",
    },
    "& .MuiTableCell-body": {
      borderColor: "divider",
    },
  },
  guestCell: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  avatar: {
    width: 30,
    height: 30,
    fontSize: "0.85rem",
    fontWeight: 700,
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
  },
  guestName: {
    fontWeight: 600,
    fontSize: "0.88rem",
    whiteSpace: "nowrap",
  },
  statusChip: {
    fontWeight: 600,
  },
  total: {
    fontWeight: 700,
    fontSize: "0.88rem",
  },
  date: {
    fontSize: "0.82rem",
    color: "text.secondary",
    whiteSpace: "nowrap",
  },
  empty: {
    py: 6,
    textAlign: "center",
  },
};
