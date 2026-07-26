import { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  Button,
  Link as MuiLink,
  Grow,
} from "@mui/material";
import { MdLock, MdCheckCircle, MdArrowBack } from "react-icons/md";
import {
  resetPassword,
  selectAuthError,
  selectAuthFieldErrors,
  selectAuthMessage,
  selectAuthLoading,
  clearAuthError,
  clearAuthMessage,
} from "@/features/AuthSlice";
import FormField from "@/components/common/FormField/FormField";
import Logo from "@/components/common/Logo/Logo";
import AuthLayout from "@/components/layout/AuthLayout/AuthLayout";
import { useSnackbar } from "@/hooks/useSnackbar";
import { resetPasswordStyles } from "@/components/pages/ResetPassword/ResetPassword.styles";

const ResetPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { resetToken } = useParams();
  const snackbar = useSnackbar();

  const error = useSelector(selectAuthError);
  const fieldErrors = useSelector(selectAuthFieldErrors);
  const message = useSelector(selectAuthMessage);
  const isSubmitting = useSelector(selectAuthLoading("auth/resetPassword"));

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) setDone(true);
  }, [message]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
      dispatch(clearAuthMessage());
    };
  }, [dispatch]);

  const handleSubmit = () => {
    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      return;
    }
    setConfirmError("");
    dispatch(resetPassword({ resetToken, password }));
  };

  return (
    <AuthLayout>
      <Grow in timeout={450}>
        <Paper elevation={0} sx={resetPasswordStyles.card}>
          <Box sx={resetPasswordStyles.logoWrap}>
            <Logo variant="stacked" height={150} />
          </Box>

          {!done ? (
            <Box sx={resetPasswordStyles.stepFade}>
              <Typography variant="h5" sx={resetPasswordStyles.title}>
                Set a new password
              </Typography>
              <Typography variant="body2" sx={resetPasswordStyles.subtitle}>
                Choose a strong password you haven't used before
              </Typography>

              <Box sx={resetPasswordStyles.form}>
                <FormField
                  name="password"
                  label="New password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  error={fieldErrors.password}
                  startIcon={<MdLock />}
                />
                <FormField
                  name="confirmPassword"
                  label="Confirm new password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  error={confirmError}
                  startIcon={<MdLock />}
                />

                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  sx={resetPasswordStyles.submit}
                >
                  {isSubmitting ? "Updating..." : "Reset password"}
                </Button>
              </Box>
            </Box>
          ) : (
            <Box sx={resetPasswordStyles.stepFade}>
              <Box sx={resetPasswordStyles.successIcon}>
                <MdCheckCircle size={56} />
              </Box>
              <Typography variant="h5" sx={resetPasswordStyles.title}>
                Password updated
              </Typography>
              <Typography variant="body2" sx={resetPasswordStyles.subtitle}>
                Your password has been reset successfully. You can now log in
                with your new password.
              </Typography>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                onClick={() => navigate("/login")}
                sx={resetPasswordStyles.submit}
              >
                Go to login
              </Button>
            </Box>
          )}

          {!done ? (
            <MuiLink
              component="button"
              type="button"
              onClick={() => navigate("/login")}
              sx={resetPasswordStyles.backLink}
            >
              <MdArrowBack size={16} />
              Back to login
            </MuiLink>
          ) : null}
        </Paper>
      </Grow>
    </AuthLayout>
  );
};

export default ResetPassword;
