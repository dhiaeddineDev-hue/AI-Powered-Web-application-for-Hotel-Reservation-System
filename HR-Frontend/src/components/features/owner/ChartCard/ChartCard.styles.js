export const chartCardStyles = {
  card: {
    p: 2.5,
    borderRadius: 3,
    border: "1px solid",
    borderColor: "divider",
    bgcolor: "background.paper",
    display: "flex",
    flexDirection: "column",
    height: "100%",
    minWidth: 0,
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 1,
    mb: 2,
  },
  title: {
    fontWeight: 700,
    fontSize: "1.02rem",
  },
  subtitle: {
    fontSize: "0.82rem",
    color: "text.secondary",
    mt: 0.25,
  },
  body: {
    flex: 1,
    minHeight: 260,
    width: "100%",
    display: "flex", 
    flexDirection: "column",
    justifyContent: "center",
    overflow: "visible", 
    "& > div": {
      width: "100%",
      overflow: "visible", 
    },
  },
  empty: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    minHeight: 220,
  },
  emptyText: {
    color: "text.secondary",
    fontSize: "0.9rem",
  },
};
