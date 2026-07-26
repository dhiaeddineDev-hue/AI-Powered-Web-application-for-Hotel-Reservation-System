export const navbarStyles = {
  appBar: {
    borderBottom: "1px solid",
    borderColor: "divider",
    backdropFilter: "blur(8px)",
  },
  toolbar: {
    minHeight: 68,
    gap: 2,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    cursor: "pointer",
    userSelect: "none",
  },
  logo: {
    height: 36,
    width: "auto",
    objectFit: "contain",
  },
  navLinks: {
    display: "flex",
    alignItems: "center",
    gap: 0.5,
    ml: 4,
    flexGrow: 1,
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: 1.5,
  },
  avatar: {
    cursor: "pointer",
    bgcolor: "secondary.main",
    color: "secondary.contrastText",
    width: 40,
    height: 40,
    fontWeight: 600,
    transition: "transform 0.2s ease",
    "&:hover": { transform: "scale(1.05)" },
  },
  authButtons: {
    display: "flex",
    alignItems: "center",
    gap: 1,
  },
  menuPaper: {
    mt: 1.5,
    minWidth: 240,
    borderRadius: 1.5,
    overflow: "visible",
    boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
  },
  menuItem: {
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
