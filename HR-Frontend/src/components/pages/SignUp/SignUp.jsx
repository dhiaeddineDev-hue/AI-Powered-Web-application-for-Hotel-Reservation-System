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
import {
  MdPerson,
  MdEmail,
  MdLock,
  MdBadge,
  MdOutlineLocationCity,
} from "react-icons/md";
import {
  signUp,
  selectIsAuthenticated,
  selectAuthError,
  selectAuthFieldErrors,
  selectAuthLoading,
  clearAuthError,
} from "@/features/AuthSlice";
import FormField from "@/components/common/FormField/FormField";
import PhoneField from "@/components/common/PhoneField/PhoneField";
import CountrySelect from "@/components/common/CountrySelect/CountrySelect";
import Logo from "@/components/common/Logo/Logo";
import AuthLayout from "@/components/layout/AuthLayout/AuthLayout";
import { useSnackbar } from "@/hooks/useSnackbar";
import { DEFAULT_COUNTRY } from "@/utils/countries";
import { signUpStyles } from "@/components/pages/SignUp/SignUp.styles";

const initialUser = {
  firstName: "",
  lastName: "",
  email: "",
  username: "",
  password: "",
};

const initialGuest = {
  dateOfBirth: "",
  country: "",
  city: "",
};

const SignUp = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const snackbar = useSnackbar();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const error = useSelector(selectAuthError);
  const fieldErrors = useSelector(selectAuthFieldErrors);
  const isSubmitting = useSelector(selectAuthLoading("auth/signUp"));

  const [userData, setUserData] = useState(initialUser);
  const [guestData, setGuestData] = useState(initialGuest);
  const [dialCode, setDialCode] = useState(DEFAULT_COUNTRY.dial);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");

  useEffect(() => {
    if (isAuthenticated) navigate("/");
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    return () => dispatch(clearAuthError());
  }, [dispatch]);

  const handleUserChange = (event) => {
    const { name, value } = event.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleGuestChange = (event) => {
    const { name, value } = event.target;
    setGuestData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (userData.password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      return;
    }
    setConfirmError("");
    const fullPhone = `${dialCode}${phoneNumber}`;
    dispatch(
      signUp({
        userData: { ...userData, phoneNumber: fullPhone },
        guestData,
      }),
    );
  };

  return (
    <AuthLayout>
      <Grow in timeout={450}>
        <Paper elevation={0} sx={signUpStyles.card}>
          <Box sx={signUpStyles.logoWrap}>
            <Logo variant="stacked" height={150} />
          </Box>

          <Box sx={signUpStyles.stepFade}>
            <Typography variant="h5" sx={signUpStyles.title}>
              Create your account
            </Typography>
            <Typography variant="body2" sx={signUpStyles.subtitle}>
              Join Hotelify and start booking smarter stays
            </Typography>

            <Box sx={signUpStyles.form}>
              <Typography sx={signUpStyles.sectionLabel}>
                Personal information
              </Typography>
              <Box sx={signUpStyles.fieldRow}>
                <Box sx={signUpStyles.fieldHalf}>
                  <FormField
                    name="firstName"
                    label="First name"
                    value={userData.firstName}
                    onChange={handleUserChange}
                    error={fieldErrors.firstName}
                    startIcon={<MdPerson />}
                  />
                </Box>
                <Box sx={signUpStyles.fieldHalf}>
                  <FormField
                    name="lastName"
                    label="Last name"
                    value={userData.lastName}
                    onChange={handleUserChange}
                    error={fieldErrors.lastName}
                    startIcon={<MdPerson />}
                  />
                </Box>
              </Box>
              <Box sx={signUpStyles.fieldRow}>
                <Box sx={signUpStyles.fieldFull}>
                  <FormField
                    name="email"
                    label="Email"
                    type="email"
                    value={userData.email}
                    onChange={handleUserChange}
                    error={fieldErrors.email}
                    startIcon={<MdEmail />}
                  />
                </Box>
              </Box>
              <Box sx={signUpStyles.fieldRow}>
                <Box sx={signUpStyles.fieldFull}>
                  <PhoneField
                    dial={dialCode}
                    number={phoneNumber}
                    onDialChange={setDialCode}
                    onNumberChange={setPhoneNumber}
                    error={fieldErrors.phoneNumber}
                  />
                </Box>
              </Box>

              <Typography sx={signUpStyles.sectionLabel}>
                Account credentials
              </Typography>
              <Box sx={signUpStyles.fieldRow}>
                <Box sx={signUpStyles.fieldFull}>
                  <FormField
                    name="username"
                    label="Username"
                    value={userData.username}
                    onChange={handleUserChange}
                    error={fieldErrors.username}
                    startIcon={<MdBadge />}
                  />
                </Box>
              </Box>
              <Box sx={signUpStyles.fieldHalf}>
                <FormField
                  name="password"
                  label="Password"
                  type="password"
                  value={userData.password}
                  onChange={handleUserChange}
                  error={fieldErrors.password}
                  startIcon={<MdLock />}
                />
              </Box>
              <Box sx={signUpStyles.fieldHalf}>
                <FormField
                  name="confirmPassword"
                  label="Confirm password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  error={confirmError}
                  startIcon={<MdLock />}
                />
              </Box>

              <Typography sx={signUpStyles.sectionLabel}>
                Guest details
              </Typography>
              <Box sx={signUpStyles.fieldRow}>
                <Box sx={signUpStyles.fieldHalf}>
                  <FormField
                    name="dateOfBirth"
                    label="Date of birth"
                    type="date"
                    value={guestData.dateOfBirth}
                    onChange={handleGuestChange}
                    error={fieldErrors.dateOfBirth}
                  />
                </Box>
                <Box sx={signUpStyles.fieldHalf}>
                  <CountrySelect
                    name="country"
                    value={guestData.country}
                    onChange={handleGuestChange}
                    error={fieldErrors.country}
                  />
                </Box>
              </Box>
              <Box sx={signUpStyles.fieldRow}>
                <Box sx={signUpStyles.fieldFull}>
                  <FormField
                    name="city"
                    label="City"
                    value={guestData.city}
                    onChange={handleGuestChange}
                    error={fieldErrors.city}
                    startIcon={<MdOutlineLocationCity />}
                  />
                </Box>
              </Box>

              <Button
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                onClick={handleSubmit}
                disabled={isSubmitting}
                sx={signUpStyles.submit}
              >
                {isSubmitting ? "Creating account..." : "Sign Up"}
              </Button>
            </Box>

            <Typography variant="body2" sx={signUpStyles.footer}>
              Already have an account?{" "}
              <MuiLink
                component="button"
                type="button"
                onClick={() => navigate("/login")}
                sx={signUpStyles.footerLink}
              >
                Log in
              </MuiLink>
            </Typography>
          </Box>
        </Paper>
      </Grow>
    </AuthLayout>
  );
};

export default SignUp;
