import { Box, Typography, Tooltip } from "@mui/material";
import { MdSpaceDashboard, MdApartment, MdEventNote } from "react-icons/md";
import { NavLink } from "react-router-dom";
import Logo from "@/components/common/Logo/Logo";
import { ownerSidebarStyles } from "@/components/layout/owner/OwnerSidebar/OwnerSidebar.styles";

const NAV_ITEMS = [
  { to: "/owner", label: "Home", icon: MdSpaceDashboard, end: true },
  { to: "/owner/hotel", label: "Hotel", icon: MdApartment },
  { to: "/owner/reservations", label: "Reservations", icon: MdEventNote },
];

const OwnerSidebar = ({ collapsed, onNavigate }) => {
  return (
    <Box sx={ownerSidebarStyles.root(collapsed)}>
      <Box sx={ownerSidebarStyles.brand}>
        {collapsed ? (
          <Logo variant="icon" height={36} onDark />
        ) : (
          <Logo variant="horizontal" height={38} onDark />
        )}
      </Box>

      <Box sx={ownerSidebarStyles.section}>
        {!collapsed ? (
          <Typography sx={ownerSidebarStyles.sectionLabel}>
            Management
          </Typography>
        ) : null}
        <Box component="nav" sx={ownerSidebarStyles.nav}>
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
                  <Box sx={ownerSidebarStyles.navItem(isActive, collapsed)}>
                    <Box sx={ownerSidebarStyles.navIcon}>
                      <Icon size={22} />
                    </Box>
                    {!collapsed ? (
                      <Typography sx={ownerSidebarStyles.navLabel}>
                        {label}
                      </Typography>
                    ) : null}
                    {isActive ? (
                      <Box sx={ownerSidebarStyles.activeBar} />
                    ) : null}
                  </Box>
                )}
              </NavLink>
            </Tooltip>
          ))}
        </Box>
      </Box>

      {!collapsed ? (
        <Box sx={ownerSidebarStyles.footer}>
          <Typography sx={ownerSidebarStyles.footerText}>
            Hotelify Owner
          </Typography>
          <Typography sx={ownerSidebarStyles.footerSub}>
            Manage your property
          </Typography>
        </Box>
      ) : null}
    </Box>
  );
};

export default OwnerSidebar;
