export const authRecordsTableStyles = {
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
  userCell: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  avatar: {
    width: 34,
    height: 34,
    fontSize: "0.85rem",
    fontWeight: 700,
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
  },
  userText: {
    minWidth: 0,
  },
  userName: {
    fontWeight: 600,
    fontSize: "0.88rem",
    whiteSpace: "nowrap",
  },
  userEmail: {
    fontSize: "0.76rem",
    color: "text.secondary",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: 200,
  },
  typeChip: (color) => ({
    fontWeight: 700,
    fontSize: "0.68rem",
    textTransform: "capitalize",
    bgcolor: `${color}1A`,
    color,
  }),
  action: (color) => ({
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    color,
  }),
  actionText: {
    fontWeight: 600,
    fontSize: "0.85rem",
  },
  date: {
    fontSize: "0.82rem",
    color: "text.secondary",
    whiteSpace: "nowrap",
  },
  empty: {
    py: 5,
    textAlign: "center",
  },
};
