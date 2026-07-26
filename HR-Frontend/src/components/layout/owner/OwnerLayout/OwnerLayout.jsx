import { useState } from "react";
import { Box, Drawer, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Outlet, useLocation } from "react-router-dom";
import OwnerSidebar from "@/components/layout/owner/OwnerSidebar/OwnerSidebar";
import OwnerTopbar from "@/components/layout/owner/OwnerTopbar/OwnerTopbar";
import { ownerLayoutStyles } from "@/components/layout/owner/OwnerLayout/OwnerLayout.styles";

const TITLE_MAP = [
  { match: /^\/owner\/hotel/, title: "My Hotel" },
  { match: /^\/owner\/reservations/, title: "Reservations" },
  { match: /^\/owner\/account/, title: "My Account" },
  { match: /^\/owner\/?$/, title: "Dashboard" },
];

const resolveTitle = (pathname) => {
  const found = TITLE_MAP.find((entry) => entry.match.test(pathname));
  return found ? found.title : "Dashboard";
};

const OwnerLayout = () => {
  const theme = useTheme();
  const location = useLocation();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const title = resolveTitle(location.pathname);

  const toggleSidebar = () => {
    if (isMobile) setMobileOpen((prev) => !prev);
    else setCollapsed((prev) => !prev);
  };

  return (
    <Box sx={ownerLayoutStyles.root}>
      {isMobile ? (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          slotProps={{ paper: { sx: ownerLayoutStyles.drawerPaper } }}
        >
          <OwnerSidebar
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
          />
        </Drawer>
      ) : (
        <OwnerSidebar collapsed={collapsed} />
      )}

      <Box sx={ownerLayoutStyles.main}>
        <OwnerTopbar
          title={title}
          onToggleSidebar={toggleSidebar}
          collapsed={collapsed}
        />
        <Box component="main" sx={ownerLayoutStyles.content}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default OwnerLayout;
