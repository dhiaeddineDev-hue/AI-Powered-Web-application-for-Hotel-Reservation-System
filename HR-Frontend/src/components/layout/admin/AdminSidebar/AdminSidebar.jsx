import { Box, Typography, Tooltip } from "@mui/material";
import {
  MdSpaceDashboard,
  MdGroups,
  MdApartment,
  MdEventNote,
  MdInsights,
} from "react-icons/md";
import { NavLink } from "react-router-dom";
import Logo from "@/components/common/Logo/Logo";
import { adminSidebarStyles } from "@/components/layout/admin/AdminSidebar/AdminSidebar.styles";

const NAV_ITEMS = [
  { to: "/admin", label: "Home", icon: MdSpaceDashboard, end: true },
  { to: "/admin/users", label: "Users", icon: MdGroups },
  { to: "/admin/hotels", label: "Hotels", icon: MdApartment },
  { to: "/admin/reservations", label: "Reservations", icon: MdEventNote },
  { to: "/admin/ai-models", label: "AI Models", icon: MdInsights },
];

const AdminSidebar = ({ collapsed, onNavigate }) => {
  return (
    <Box sx={adminSidebarStyles.root(collapsed)}>
      <Box sx={adminSidebarStyles.brand}>
        {collapsed ? (
          <Logo variant="icon" height={36} onDark />
        ) : (
          <Logo variant="horizontal" height={38} onDark />
        )}
      </Box>

      <Box sx={adminSidebarStyles.section}>
        {!collapsed ? (
          <Typography sx={adminSidebarStyles.sectionLabel}>
            Administration
          </Typography>
        ) : null}
        <Box component="nav" sx={adminSidebarStyles.nav}>
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <Tooltip
              key={to}
              title={collapsed ? label : ""}
              placement="right"
              arrow
            >
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                style={{ textDecoration: "none" }}
              >
                {({ isActive }) => (
                  <Box sx={adminSidebarStyles.navItem(isActive, collapsed)}>
                    <Box sx={adminSidebarStyles.navIcon}>
                      <Icon size={22} />
                    </Box>
                    {!collapsed ? (
                      <Typography sx={adminSidebarStyles.navLabel}>
                        {label}
                      </Typography>
                    ) : null}
                    {isActive ? (
                      <Box sx={adminSidebarStyles.activeBar} />
                    ) : null}
                  </Box>
                )}
              </NavLink>
            </Tooltip>
          ))}
        </Box>
      </Box>

      {!collapsed ? (
        <Box sx={adminSidebarStyles.footer}>
          <Typography sx={adminSidebarStyles.footerText}>
            Hotelify Admin
          </Typography>
          <Typography sx={adminSidebarStyles.footerSub}>
            Platform management
          </Typography>
        </Box>
      ) : null}
    </Box>
  );
};

export default AdminSidebar;
