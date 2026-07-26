import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { Box, CircularProgress } from "@mui/material";
import {
  selectIsAuthenticated,
  selectIsBootstrapping,
  selectAuthUser,
} from "@/features/AuthSlice";

const resolveUserType = (user) =>
  user?.type ||
  user?.user?.type ||
  user?.moreData?.user?.type ||
  user?.role ||
  null;

const ProtectedRoute = ({ children, allowedRoles }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isBootstrapping = useSelector(selectIsBootstrapping);
  const user = useSelector(selectAuthUser);
  const location = useLocation();

  if (isBootstrapping) {
    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
        }}
      >
        <CircularProgress color="secondary" />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const userType = resolveUserType(user);
    if (!allowedRoles.includes(userType)) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
