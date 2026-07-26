import { useState } from "react";
import {
  AppBar,
  Toolbar,
  Box,
  Button,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  Container,
} from "@mui/material";
import {
  MdPerson,
  MdRateReview,
  MdFavorite,
  MdLogout,
  MdMeetingRoom,
} from "react-icons/md";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  selectIsAuthenticated,
  selectIsBootstrapping,
  selectAuthUser,
  logout,
} from "@/features/AuthSlice";
import ThemeModeToggle from "@/components/common/ThemeModeToggle/ThemeModeToggle";
import Logo from "@/components/common/Logo/Logo";
import { buildImageUrl } from "@/utils/imageUrl";
import { navbarStyles } from "@/components/layout/Navbar/Navbar.styles";
import { NavLinkButton } from "@/components/layout/Navbar/Navbar.styled";

const pick = (...candidates) =>
  candidates.find(
    (value) => value !== undefined && value !== null && value !== "",
  );

const resolveDisplay = (user) => {
  if (!user) return { fullName: "", email: "", profileImage: "", initial: "U" };

  const layers = [
    user,
    user.user,
    user.data,
    user.moreData,
    user.moreData?.user,
    user.guest,
    user.guest?.user,
  ].filter(Boolean);

  const get = (key) => {
    for (const layer of layers) {
      if (
        layer &&
        layer[key] !== undefined &&
        layer[key] !== null &&
        layer[key] !== ""
      ) {
        return layer[key];
      }
    }
    return "";
  };

  const firstName = get("firstName");
  const lastName = get("lastName");
  const username = get("username");
  const email = get("email");
  const profileImage = get("profileImage");
  const fullName = `${firstName} ${lastName}`.trim() || username || "";
  const initial = (fullName || username || email || "U")
    .charAt(0)
    .toUpperCase();

  return {
    fullName,
    email,
    profileImage: buildImageUrl(profileImage),
    initial,
  };
};

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isBootstrapping = useSelector(selectIsBootstrapping);
  const user = useSelector(selectAuthUser);
  const [anchorEl, setAnchorEl] = useState(null);

  const display = resolveDisplay(user);
  const openMenu = (event) => setAnchorEl(event.currentTarget);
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

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="sticky" color="inherit" sx={navbarStyles.appBar}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={navbarStyles.toolbar}>
          <Box sx={navbarStyles.brand} onClick={() => navigate("/")}>
            <Logo variant="horizontal" height={42} />
          </Box>

          <Box sx={navbarStyles.navLinks}>
            <NavLinkButton
              active={isActive("/") ? 1 : 0}
              onClick={() => navigate("/")}
            >
              Home
            </NavLinkButton>
            {!isBootstrapping && isAuthenticated ? (
              <NavLinkButton
                active={isActive("/reservations") ? 1 : 0}
                onClick={() => navigate("/reservations")}
              >
                Reservations
              </NavLinkButton>
            ) : null}
          </Box>

          <Box sx={navbarStyles.right}>
            <ThemeModeToggle />
            {isBootstrapping ? null : isAuthenticated ? (
              <>
                <Avatar
                  src={display.profileImage}
                  onClick={openMenu}
                  sx={navbarStyles.avatar}
                >
                  {display.initial}
                </Avatar>
                <Menu
                  anchorEl={anchorEl}
                  open={Boolean(anchorEl)}
                  onClose={closeMenu}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                  slotProps={{ paper: { sx: navbarStyles.menuPaper } }}
                >
                  <Box sx={navbarStyles.menuHeader}>
                    <Avatar
                      src={display.profileImage}
                      sx={navbarStyles.menuAvatar}
                    >
                      {display.initial}
                    </Avatar>
                    <Box>
                      <Typography sx={navbarStyles.menuName}>
                        {display.fullName || "Guest"}
                      </Typography>
                      <Typography sx={navbarStyles.menuEmail}>
                        {display.email}
                      </Typography>
                    </Box>
                  </Box>
                  <Divider />
                  <MenuItem
                    onClick={() => go("/account")}
                    selected={isActive("/account")}
                    sx={navbarStyles.menuItem}
                  >
                    <ListItemIcon>
                      <MdPerson size={20} />
                    </ListItemIcon>
                    <ListItemText>My Account</ListItemText>
                  </MenuItem>
                  <MenuItem
                    onClick={() => go("/my-reviews")}
                    selected={isActive("/my-reviews")}
                    sx={navbarStyles.menuItem}
                  >
                    <ListItemIcon>
                      <MdRateReview size={20} />
                    </ListItemIcon>
                    <ListItemText>Reviews</ListItemText>
                  </MenuItem>
                  <MenuItem
                    onClick={() => go("/favorites")}
                    selected={isActive("/favorites")}
                    sx={navbarStyles.menuItem}
                  >
                    <ListItemIcon>
                      <MdFavorite size={20} />
                    </ListItemIcon>
                    <ListItemText>Favorites</ListItemText>
                  </MenuItem>
                  <Divider />
                  <MenuItem sx={navbarStyles.logoutItem} onClick={handleLogout}>
                    <ListItemIcon>
                      <MdLogout size={20} />
                    </ListItemIcon>
                    <ListItemText>Logout</ListItemText>
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Box sx={navbarStyles.authButtons}>
                <Button color="inherit" onClick={() => navigate("/login")}>
                  Log In
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => navigate("/signup")}
                >
                  Sign Up
                </Button>
              </Box>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
