import { useState } from "react";
import {
  Box,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Tooltip,
} from "@mui/material";
import {
  MdSpaceDashboard,
  MdOutlineSpaceDashboard,
  MdPerson,
  MdLogout,
  MdHome,
} from "react-icons/md";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { selectAuthUser, logout } from "@/features/AuthSlice";
import { buildImageUrl } from "@/utils/imageUrl";
import ThemeModeToggle from "@/components/common/ThemeModeToggle/ThemeModeToggle";
import { adminTopbarStyles } from "@/components/layout/admin/AdminTopbar/AdminTopbar.styles";

const resolveDisplay = (user) => {
  if (!user) return { fullName: "", email: "", profileImage: "", initial: "A" };
  const layers = [
    user,
    user.user,
    user.data,
    user.moreData,
    user.moreData?.user,
    user.admin,
    user.admin?.user,
  ].filter(Boolean);
  const get = (key) => {
    for (const layer of layers) {
      if (layer[key] !== undefined && layer[key] !== null && layer[key] !== "")
        return layer[key];
    }
    return "";
  };
  const firstName = get("firstName");
  const lastName = get("lastName");
  const username = get("username");
  const email = get("email");
  const fullName = `${firstName} ${lastName}`.trim() || username || "";
  const initial = (fullName || username || email || "A")
    .charAt(0)
    .toUpperCase();
  return {
    fullName,
    email,
    profileImage: buildImageUrl(get("profileImage")),
    initial,
  };
};

const AdminTopbar = ({ title, onToggleSidebar, collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const user = useSelector(selectAuthUser);
  const display = resolveDisplay(user);
  const [anchorEl, setAnchorEl] = useState(null);

  const closeMenu = () => setAnchorEl(null);
  const go = (path) => {
    closeMenu();
    navigate(path);
  };
  const handleLogout = async () => {
    closeMenu();
    await dispatch(logout());
    navigate("/login");
  };

  return (
    <Box sx={adminTopbarStyles.root}>
      <Box sx={adminTopbarStyles.left}>
        <Tooltip
          title={collapsed ? "Expand Dashboard Menu" : "Narrow Dashboard Menu"}
          arrow
        >
          <IconButton onClick={onToggleSidebar} sx={adminTopbarStyles.menuBtn}>
            {collapsed ? (
              <MdOutlineSpaceDashboard size={22} />
            ) : (
              <MdSpaceDashboard size={22} />
            )}
          </IconButton>
        </Tooltip>
        <Typography sx={adminTopbarStyles.title}>{title}</Typography>
      </Box>

      <Box sx={adminTopbarStyles.right}>
        <Tooltip title="Go to public site">
          <IconButton
            onClick={() => navigate("/")}
            sx={adminTopbarStyles.iconBtn}
          >
            <MdHome size={20} />
          </IconButton>
        </Tooltip>
        <ThemeModeToggle />
        <Avatar
          src={display.profileImage}
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{
            ...adminTopbarStyles.avatar,
            ...(location.pathname === "/admin/account"
              ? adminTopbarStyles.avatarActive
              : {}),
          }}
        >
          {display.initial}
        </Avatar>
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={closeMenu}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          transformOrigin={{ vertical: "top", horizontal: "right" }}
          slotProps={{ paper: { sx: adminTopbarStyles.menuPaper } }}
        >
          <Box sx={adminTopbarStyles.menuHeader}>
            <Avatar
              src={display.profileImage}
              sx={adminTopbarStyles.menuAvatar}
            >
              {display.initial}
            </Avatar>
            <Box>
              <Typography sx={adminTopbarStyles.menuName}>
                {display.fullName || "Admin"}
              </Typography>
              <Typography sx={adminTopbarStyles.menuEmail}>
                {display.email}
              </Typography>
            </Box>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => go("/admin/account")}
            selected={location.pathname === "/admin/account"}
            sx={adminTopbarStyles.accountItem}
          >
            <ListItemIcon>
              <MdPerson size={20} />
            </ListItemIcon>
            <ListItemText>My Account</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={adminTopbarStyles.logoutItem}>
            <ListItemIcon>
              <MdLogout size={20} />
            </ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
};

export default AdminTopbar;
