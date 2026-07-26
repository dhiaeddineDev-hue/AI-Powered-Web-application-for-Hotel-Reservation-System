import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import {
  selectIsAuthenticated,
  selectIsBootstrapping,
  selectAuthUser,
} from "@/features/AuthSlice";
import { resolveUserType, homeRouteForRole } from "@/utils/roleRoutes";

const RoleRedirect = ({ children, blockRoles = [] }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isBootstrapping = useSelector(selectIsBootstrapping);
  const user = useSelector(selectAuthUser);

  if (isBootstrapping) return children;

  if (isAuthenticated) {
    const role = resolveUserType(user);
    if (blockRoles.includes(role)) {
      return <Navigate to={homeRouteForRole(role)} replace />;
    }
  }

  return children;
};

export default RoleRedirect;
