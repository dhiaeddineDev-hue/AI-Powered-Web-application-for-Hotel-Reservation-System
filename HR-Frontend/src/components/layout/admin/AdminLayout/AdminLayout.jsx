import { useState } from "react";
import { Box, Drawer, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "@/components/layout/admin/AdminSidebar/AdminSidebar";
import AdminTopbar from "@/components/layout/admin/AdminTopbar/AdminTopbar";
import { adminLayoutStyles } from "@/components/layout/admin/AdminLayout/AdminLayout.styles";

const TITLE_MAP = [
  { match: /^\/admin\/users/, title: "Users" },
  { match: /^\/admin\/hotels\/[^/]+/, title: "Hotel Details" },
  { match: /^\/admin\/hotels/, title: "Hotels" },
  { match: /^\/admin\/reservations/, title: "Reservations" },
  { match: /^\/admin\/ai-model/, title: "AI Model" },
  { match: /^\/admin\/account/, title: "My Account" },
  { match: /^\/admin\/?$/, title: "Dashboard" },
];

const resolveTitle = (pathname) => {
  const found = TITLE_MAP.find((entry) => entry.match.test(pathname));
  return found ? found.title : "Dashboard";
};

const AdminLayout = () => {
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
    <Box sx={adminLayoutStyles.root}>
      {isMobile ? (
        <Drawer
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          slotProps={{ paper: { sx: adminLayoutStyles.drawerPaper } }}
        >
          <AdminSidebar
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
          />
        </Drawer>
      ) : (
        <AdminSidebar collapsed={collapsed} />
      )}

      <Box sx={adminLayoutStyles.main}>
        <AdminTopbar
          title={title}
          onToggleSidebar={toggleSidebar}
          collapsed={collapsed}
        />
        <Box component="main" sx={adminLayoutStyles.content}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
