export const SIDEBAR_WIDTH = 256;
export const SIDEBAR_COLLAPSED = 80;

export const adminSidebarStyles = {
  root: (collapsed) => ({
    width: collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_WIDTH,
    flexShrink: 0,
    height: "100vh",
    position: "sticky",
    top: 0,
    bgcolor: "#0B1F3A",
    color: "#EAF0F8",
    display: "flex",
    flexDirection: "column",
    borderRight: "1px solid rgba(255,255,255,0.06)",
    transition: "width 0.25s cubic-bezier(0.4,0,0.2,1)",
    overflow: "hidden",
  }),
  brand: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    height: 72,
    px: 2,
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    flexShrink: 0,
  },
  section: {
    flex: 1,
    py: 2,
    overflowY: "auto",
  },
  sectionLabel: {
    px: 3,
    mb: 1,
    fontSize: "0.7rem",
    fontWeight: 700,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: "rgba(234,240,248,0.45)",
  },
  nav: {
    display: "flex",
    flexDirection: "column",
    gap: 0.5,
    px: 1.5,
  },
  navItem: (active, collapsed) => ({
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: collapsed ? "center" : "flex-start",
    gap: 1.5,
    px: collapsed ? 0 : 2,
    py: 1.3,
    borderRadius: 2,
    cursor: "pointer",
    color: active ? "#C9A24B" : "rgba(234,240,248,0.8)",
    backgroundColor: active ? "rgba(201,162,75,0.12)" : "transparent",
    transition: "background-color 0.2s ease, color 0.2s ease",
    "&:hover": {
      backgroundColor: active
        ? "rgba(201,162,75,0.16)"
        : "rgba(255,255,255,0.06)",
      color: active ? "#C9A24B" : "#fff",
    },
  }),
  navIcon: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  navLabel: {
    fontSize: "0.92rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  activeBar: {
    position: "absolute",
    left: -12,
    top: "50%",
    transform: "translateY(-50%)",
    width: 4,
    height: 22,
    borderRadius: 4,
    bgcolor: "#C9A24B",
  },
  footer: {
    p: 2.5,
    borderTop: "1px solid rgba(255,255,255,0.06)",
    flexShrink: 0,
  },
  footerText: {
    fontSize: "0.85rem",
    fontWeight: 700,
    color: "#C9A24B",
  },
  footerSub: {
    fontSize: "0.75rem",
    color: "rgba(234,240,248,0.5)",
  },
};
