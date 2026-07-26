import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Link as MuiLink,
  Grow,
} from "@mui/material";
import { MdPerson, MdLock, MdVpnKey } from "react-icons/md";
import {
  login,
  enterAccessCode,
  resetTwoStep,
  selectIsAuthenticated,
  selectAuthUser,
  selectAuthError,
  selectAuthFieldErrors,
  selectPendingTwoStep,
  selectPendingType,
  selectAuthLoading,
  clearAuthError,
} from "@/features/AuthSlice";
import FormField from "@/components/common/FormField/FormField";
import Logo from "@/components/common/Logo/Logo";
import AuthLayout from "@/components/layout/AuthLayout/AuthLayout";
import { useSnackbar } from "@/hooks/useSnackbar";
import { resolveUserType, homeRouteForRole } from "@/utils/roleRoutes";
import { loginStyles } from "@/components/pages/Login/Login.styles";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authUser = useSelector(selectAuthUser);
  const error = useSelector(selectAuthError);
  const fieldErrors = useSelector(selectAuthFieldErrors);
  const pendingTwoStep = useSelector(selectPendingTwoStep);
  const pendingType = useSelector(selectPendingType);
  const isLoggingIn = useSelector(selectAuthLoading("auth/login"));
  const isVerifying = useSelector(selectAuthLoading("auth/enterAccessCode"));

  const [credentials, setCredentials] = useState({
    username: "",
    password: "",
  });
  const [accessCode, setAccessCode] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      const role = resolveUserType(authUser);
      navigate(homeRouteForRole(role), { replace: true });
    }
  }, [isAuthenticated, authUser, navigate]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
      dispatch(resetTwoStep());
    };
  }, [dispatch]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
  };

  const handleLogin = () => {
    dispatch(login(credentials));
  };

  const handleVerify = () => {
    dispatch(enterAccessCode({ accessCode }));
  };

  return (
    <AuthLayout>
      <Grow in timeout={450}>
        <Paper elevation={0} sx={loginStyles.card}>
          <Box sx={loginStyles.logoWrap}>
            <Logo variant="stacked" height={150} />
          </Box>

          {!pendingTwoStep ? (
            <Box sx={loginStyles.stepFade}>
              <Typography variant="h5" sx={loginStyles.title}>
                Welcome back
              </Typography>
              <Typography variant="body2" sx={loginStyles.subtitle}>
                Sign in to continue to your account
              </Typography>

              <Box sx={loginStyles.form}>
                <FormField
                  name="username"
                  label="Username"
                  value={credentials.username}
                  onChange={handleChange}
                  error={fieldErrors.username}
                  startIcon={<MdPerson />}
                />
                <FormField
                  name="password"
                  label="Password"
                  type="password"
                  value={credentials.password}
                  onChange={handleChange}
                  error={fieldErrors.password}
                  startIcon={<MdLock />}
                />

                <Box sx={loginStyles.forgotRow}>
                  <MuiLink
                    component="button"
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    sx={loginStyles.forgotLink}
                  >
                    Forgot password?
                  </MuiLink>
                </Box>

                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  sx={loginStyles.submit}
                >
                  {isLoggingIn ? "Signing in..." : "Log In"}
                </Button>
              </Box>

              <Typography variant="body2" sx={loginStyles.footer}>
                Don't have an account?{" "}
                <MuiLink
                  component="button"
                  type="button"
                  onClick={() => navigate("/signup")}
                  sx={loginStyles.footerLink}
                >
                  Sign up
                </MuiLink>
              </Typography>
            </Box>
          ) : (
            <Box sx={loginStyles.stepFade}>
              <Typography variant="h5" sx={loginStyles.title}>
                Verify access code
              </Typography>
              <Typography variant="body2" sx={loginStyles.subtitle}>
                As {pendingType === "admin" ? "an" : "a"} {pendingType}, enter
                your access code to complete sign in
              </Typography>

              <Box sx={loginStyles.form}>
                <FormField
                  name="accessCode"
                  label="Access code"
                  type="password"
                  value={accessCode}
                  onChange={(event) => setAccessCode(event.target.value)}
                  error={fieldErrors.accessCode}
                  startIcon={<MdVpnKey />}
                />

                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  onClick={handleVerify}
                  disabled={isVerifying}
                  sx={loginStyles.submit}
                >
                  {isVerifying ? "Verifying..." : "Verify & Continue"}
                </Button>

                <Button
                  variant="text"
                  color="inherit"
                  fullWidth
                  onClick={() => dispatch(resetTwoStep())}
                >
                  Back to login
                </Button>
              </Box>
            </Box>
          )}
        </Paper>
      </Grow>
    </AuthLayout>
  );
};

export default Login;
