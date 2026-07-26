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
import { MdEmail, MdMarkEmailRead, MdArrowBack } from "react-icons/md";
import {
  forgotPassword,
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
import { forgotPasswordStyles } from "@/components/pages/ForgotPassword/ForgotPassword.styles";

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();

  const error = useSelector(selectAuthError);
  const fieldErrors = useSelector(selectAuthFieldErrors);
  const message = useSelector(selectAuthMessage);
  const isSubmitting = useSelector(selectAuthLoading("auth/forgotPassword"));

  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) setSubmitted(true);
  }, [message]);

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
      dispatch(clearAuthMessage());
    };
  }, [dispatch]);

  const handleSubmit = () => {
    dispatch(forgotPassword({ email }));
  };

  return (
    <AuthLayout>
      <Grow in timeout={450}>
        <Paper elevation={0} sx={forgotPasswordStyles.card}>
          <Box sx={forgotPasswordStyles.logoWrap}>
            <Logo variant="stacked" height={150} />
          </Box>

          {!submitted ? (
            <Box sx={forgotPasswordStyles.stepFade}>
              <Typography variant="h5" sx={forgotPasswordStyles.title}>
                Forgot password?
              </Typography>
              <Typography variant="body2" sx={forgotPasswordStyles.subtitle}>
                Enter your email and we'll send you a link to reset your
                password
              </Typography>

              <Box sx={forgotPasswordStyles.form}>
                <FormField
                  name="email"
                  label="Email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  error={fieldErrors.email}
                  startIcon={<MdEmail />}
                />

                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  size="large"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  sx={forgotPasswordStyles.submit}
                >
                  {isSubmitting ? "Sending..." : "Send reset link"}
                </Button>
              </Box>
            </Box>
          ) : (
            <Box sx={forgotPasswordStyles.stepFade}>
              <Box sx={forgotPasswordStyles.successIcon}>
                <MdMarkEmailRead size={56} />
              </Box>
              <Typography variant="h5" sx={forgotPasswordStyles.title}>
                Check your email
              </Typography>
              <Typography variant="body2" sx={forgotPasswordStyles.subtitle}>
                If an account exists for {email}, a reset link has been sent.
                Follow it to set a new password.
              </Typography>
            </Box>
          )}

          <MuiLink
            component="button"
            type="button"
            onClick={() => navigate("/login")}
            sx={forgotPasswordStyles.backLink}
          >
            <MdArrowBack size={16} />
            Back to login
          </MuiLink>
        </Paper>
      </Grow>
    </AuthLayout>
  );
};

export default ForgotPassword;
