export const ownerTopbarStyles = {
  root: {
    height: 72,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    px: { xs: 2, md: 3 },
    bgcolor: "background.paper",
    borderBottom: "1px solid",
    borderColor: "divider",
    position: "sticky",
    top: 0,
    zIndex: 10,
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  menuBtn: {
    color: "text.primary",
  },
  title: {
    fontSize: "1.25rem",
    fontWeight: 700,
    color: "text.primary",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  iconBtn: {
    color: "text.secondary",
  },
  avatar: {
    width: 40,
    height: 40,
    cursor: "pointer",
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
    fontWeight: 700,
    ml: 0.5,
    "&:hover": { opacity: 0.9 },
  },
  avatarActive: {
    boxShadow: "0 0 0 2px #C9A24B",
  },
  accountItem: {
    mx: 1,
    my: 0.25,
    borderRadius: 1.5,
    "&.Mui-selected": {
      bgcolor: "rgba(201,162,75,0.14)",
      color: "secondary.main",
      "& .MuiListItemIcon-root": { color: "secondary.main" },
      "&:hover": { bgcolor: "rgba(201,162,75,0.20)" },
    },
  },
  menuPaper: {
    mt: 1.5,
    minWidth: 240,
    borderRadius: 1.5,
    overflow: "visible",
    boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
  },
  menuHeader: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
    px: 2,
    py: 1.5,
  },
  menuAvatar: {
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
    width: 44,
    height: 44,
    fontWeight: 600,
  },
  menuName: {
    fontWeight: 600,
    fontSize: "0.95rem",
    lineHeight: 1.2,
  },
  menuEmail: {
    fontSize: "0.8rem",
    color: "text.secondary",
  },
  logoutItem: {
    "&:hover": {
      borderRadius: "0 0 8px 8px",
      bgcolor: "rgba(229,115,106,0.14)",
      color: "error.main",
      "& .MuiListItemIcon-root": { color: "error.main" },
    },
  },
};
