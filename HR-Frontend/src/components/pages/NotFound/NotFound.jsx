import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Box, Typography, Button } from "@mui/material";
import { MdArrowBack, MdHome, MdSearchOff } from "react-icons/md";
import { selectAuthUser } from "@/features/AuthSlice";
import { homeRouteForRole } from "@/utils/roleRoutes";
import Logo from "@/components/common/Logo/Logo";
import { notFoundStyles } from "@/components/pages/NotFound/NotFound.styles";

const resolveRole = (user) =>
  user?.type ||
  user?.user?.type ||
  user?.data?.type ||
  user?.moreData?.role ||
  null;

const NotFound = () => {
  const navigate = useNavigate();
  const user = useSelector(selectAuthUser);
  const homeRoute = homeRouteForRole(resolveRole(user));

  return (
    <Box sx={notFoundStyles.page}>
      <Box sx={notFoundStyles.card}>
        <Box sx={notFoundStyles.logo}>
          <Logo variant="horizontal" height={40} />
        </Box>

        <Box sx={notFoundStyles.iconWrap}>
          <MdSearchOff size={56} />
        </Box>

        <Typography sx={notFoundStyles.code}>404</Typography>
        <Typography sx={notFoundStyles.title}>Page not found</Typography>
        <Typography sx={notFoundStyles.text}>
          The page you're looking for doesn't exist, may have been moved, or is
          no longer available.
        </Typography>

        <Box sx={notFoundStyles.actions}>
          <Button
            variant="outlined"
            color="inherit"
            startIcon={<MdArrowBack />}
            onClick={() => navigate(-1)}
            sx={notFoundStyles.backBtn}
          >
            Go back
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<MdHome />}
            onClick={() => navigate(homeRoute)}
          >
            Back to home
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default NotFound;
