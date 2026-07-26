import { Box, IconButton } from "@mui/material";
import { MdArrowBack } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import Logo from "@/components/common/Logo/Logo";
import ThemeModeToggle from "@/components/common/ThemeModeToggle/ThemeModeToggle";
import { authLayoutStyles } from "@/components/layout/AuthLayout/AuthLayout.styles";
import { AuthPanel } from "@/components/layout/AuthLayout/AuthLayout.styled";

const AuthLayout = ({ children }) => {
  const navigate = useNavigate();

  return (
    <Box sx={authLayoutStyles.root}>
      <Box sx={authLayoutStyles.topBar}>
        <IconButton onClick={() => navigate("/")} sx={authLayoutStyles.back}>
          <MdArrowBack />
        </IconButton>
        <Box sx={authLayoutStyles.topLogo} onClick={() => navigate("/")}>
          <Logo variant="horizontal" height={38} />
        </Box>
        <ThemeModeToggle />
      </Box>

      <Box sx={authLayoutStyles.content}>
        <AuthPanel>{children}</AuthPanel>
      </Box>
    </Box>
  );
};

export default AuthLayout;
