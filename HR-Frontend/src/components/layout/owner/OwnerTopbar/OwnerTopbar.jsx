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
import { ownerTopbarStyles } from "@/components/layout/owner/OwnerTopbar/OwnerTopbar.styles";

const pick = (...candidates) =>
  candidates.find(
    (value) => value !== undefined && value !== null && value !== "",
  );

const resolveDisplay = (user) => {
  if (!user) return { fullName: "", email: "", profileImage: "", initial: "O" };
  const layers = [
    user,
    user.user,
    user.data,
    user.moreData,
    user.moreData?.user,
    user.owner,
    user.owner?.user,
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
  const initial = (fullName || username || email || "O")
    .charAt(0)
    .toUpperCase();
  return {
    fullName,
    email,
    profileImage: buildImageUrl(get("profileImage")),
    initial,
  };
};

const OwnerTopbar = ({ title, onToggleSidebar, collapsed }) => {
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
    <Box sx={ownerTopbarStyles.root}>
      <Box sx={ownerTopbarStyles.left}>
        <Tooltip
          title={collapsed ? "Expand Dashboard Menu" : "Narrow Dashboard Menu"}
          arrow
        >
          <IconButton onClick={onToggleSidebar} sx={ownerTopbarStyles.menuBtn}>
            {collapsed ? (
              <MdOutlineSpaceDashboard size={22} />
            ) : (
              <MdSpaceDashboard size={22} />
            )}
          </IconButton>
        </Tooltip>
        <Typography sx={ownerTopbarStyles.title}>{title}</Typography>
      </Box>

      <Box sx={ownerTopbarStyles.right}>
        <Tooltip title="Go to public site">
          <IconButton
            onClick={() => navigate("/")}
            sx={ownerTopbarStyles.iconBtn}
          >
            <MdHome size={20} />
          </IconButton>
        </Tooltip>
        <ThemeModeToggle />
        <Avatar
          src={display.profileImage}
          onClick={(event) => setAnchorEl(event.currentTarget)}
          sx={{
            ...ownerTopbarStyles.avatar,
            ...(location.pathname === "/owner/account"
              ? ownerTopbarStyles.avatarActive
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
          slotProps={{ paper: { sx: ownerTopbarStyles.menuPaper } }}
        >
          <Box sx={ownerTopbarStyles.menuHeader}>
            <Avatar
              src={display.profileImage}
              sx={ownerTopbarStyles.menuAvatar}
            >
              {display.initial}
            </Avatar>
            <Box>
              <Typography sx={ownerTopbarStyles.menuName}>
                {display.fullName || "Owner"}
              </Typography>
              <Typography sx={ownerTopbarStyles.menuEmail}>
                {display.email}
              </Typography>
            </Box>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => go("/owner/account")}
            selected={location.pathname === "/owner/account"}
            sx={ownerTopbarStyles.accountItem}
          >
            <ListItemIcon>
              <MdPerson size={20} />
            </ListItemIcon>
            <ListItemText>My Account</ListItemText>
          </MenuItem>
          <Divider />
          <MenuItem onClick={handleLogout} sx={ownerTopbarStyles.logoutItem}>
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

export default OwnerTopbar;
