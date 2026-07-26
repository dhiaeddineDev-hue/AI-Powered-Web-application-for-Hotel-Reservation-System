import { useEffect, useMemo, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Box,
  Container,
  Typography,
  Avatar,
  Button,
  Divider,
  Skeleton,
  IconButton,
} from "@mui/material";
import {
  MdPerson,
  MdEmail,
  MdBadge,
  MdLocationCity,
  MdCake,
  MdEdit,
  MdPhotoCamera,
  MdSave,
  MdClose,
} from "react-icons/md";
import {
  getGuest,
  updateGuest,
  selectSelectedGuest,
  selectGuestError,
  selectGuestFieldErrors,
  selectGuestMessage,
  selectGuestLoading,
  clearGuestMessage,
} from "@/features/GuestSlice";
import { selectAuthUser, fetchMe } from "@/features/AuthSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { buildImageUrl } from "@/utils/imageUrl";
import { DEFAULT_COUNTRY, findCountryByName } from "@/utils/countries";
import FormField from "@/components/common/FormField/FormField";
import PhoneField from "@/components/common/PhoneField/PhoneField";
import CountrySelect from "@/components/common/CountrySelect/CountrySelect";
import { myAccountStyles } from "@/components/pages/MyAccount/MyAccount.styles";

const resolveUserId = (user) => user?.user?._id || user?._id || null;

const resolveGuestData = (guest) => {
  if (!guest) return null;
  const user = guest.user || {};
  const get = (key) =>
    pick(guest[key], user[key], guest.moreData?.[key], guest.guest?.[key]) ||
    "";
  return {
    userId: user._id || guest.user || guest._id,
    firstName: get("firstName"),
    lastName: get("lastName"),
    email: get("email"),
    username: get("username"),
    phoneNumber: get("phoneNumber"),
    profileImage: get("profileImage"),
    country: guest.country || "",
    city: guest.city || "",
    dateOfBirth: guest.dateOfBirth ? guest.dateOfBirth.slice(0, 10) : "",
  };
};

const pick = (...candidates) =>
  candidates.find(
    (value) => value !== undefined && value !== null && value !== "",
  );

const splitPhone = (full) => {
  if (!full) return { dial: DEFAULT_COUNTRY.dial, number: "" };
  const match = full.match(/^(\+\d{1,4})(.*)$/);
  if (match) return { dial: match[1], number: match[2] };
  return { dial: DEFAULT_COUNTRY.dial, number: full };
};

const InfoRow = ({ icon, label, value }) => (
  <Box sx={myAccountStyles.infoRow}>
    <Box sx={myAccountStyles.infoIcon}>{icon}</Box>
    <Box>
      <Typography sx={myAccountStyles.infoLabel}>{label}</Typography>
      <Typography sx={myAccountStyles.infoValue}>{value || "—"}</Typography>
    </Box>
  </Box>
);

const MyAccount = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const fileInputRef = useRef(null);

  const authUser = useSelector(selectAuthUser);
  const guest = useSelector(selectSelectedGuest);
  const error = useSelector(selectGuestError);
  const fieldErrors = useSelector(selectGuestFieldErrors);
  const message = useSelector(selectGuestMessage);
  const isLoading = useSelector(selectGuestLoading("guests/getGuest"));
  const isSaving = useSelector(selectGuestLoading("guests/updateGuest"));

  const userId = useMemo(() => resolveUserId(authUser), [authUser]);
  const data = useMemo(() => resolveGuestData(guest), [guest]);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [dial, setDial] = useState(DEFAULT_COUNTRY.dial);
  const [phone, setPhone] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (userId) dispatch(getGuest(userId));
  }, [dispatch, userId]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) {
      snackbar.success(message);
      dispatch(clearGuestMessage());
      setEditing(false);
      setImageFile(null);
      setImagePreview("");
      if (userId) dispatch(getGuest(userId));
      dispatch(fetchMe());
    }
  }, [message, dispatch, snackbar, userId]);

  const startEditing = () => {
    if (!data) return;
    setForm({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      city: data.city,
      country: data.country,
      dateOfBirth: data.dateOfBirth,
    });
    const split = splitPhone(data.phoneNumber);
    setDial(split.dial);
    setPhone(split.number);
    setImageFile(null);
    setImagePreview("");
    setEditing(true);
  };

  const cancelEditing = () => {
    setEditing(false);
    setImageFile(null);
    setImagePreview("");
  };

  const updateField = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleImagePick = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSave = () => {
    const userData = {
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      phoneNumber: `${dial}${phone}`,
    };
    const guestData = {
      country: form.country,
      city: form.city,
    };
    if (form.dateOfBirth) guestData.dateOfBirth = form.dateOfBirth;

    const formData = new FormData();
    formData.append("userData", JSON.stringify(userData));
    formData.append("guestData", JSON.stringify(guestData));
    if (imageFile) formData.append("profileImage", imageFile);

    dispatch(updateGuest({ userId, formData }));
  };

  if (isLoading && !data) {
    return (
      <Container maxWidth="md" sx={myAccountStyles.page}>
        <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
        <Skeleton
          variant="rounded"
          height={320}
          sx={{ mt: 3, borderRadius: 3 }}
        />
      </Container>
    );
  }

  if (!data) {
    return (
      <Container maxWidth="md" sx={myAccountStyles.page}>
        <Typography color="text.secondary">
          Unable to load your account information.
        </Typography>
      </Container>
    );
  }

  const displayImage = imagePreview || buildImageUrl(data.profileImage);
  const fullName = `${data.firstName} ${data.lastName}`.trim();

  return (
    <Container maxWidth="md" sx={myAccountStyles.page}>
      <Box sx={myAccountStyles.header}>
        <Box sx={myAccountStyles.avatarWrap}>
          <Avatar src={displayImage} sx={myAccountStyles.avatar}>
            {(data.firstName || "U").charAt(0).toUpperCase()}
          </Avatar>
          {editing ? (
            <>
              <IconButton
                sx={myAccountStyles.cameraBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                <MdPhotoCamera size={18} />
              </IconButton>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImagePick}
              />
            </>
          ) : null}
        </Box>
        <Box sx={myAccountStyles.headerText}>
          <Typography variant="h5" sx={myAccountStyles.name}>
            {fullName || data.username}
          </Typography>
          <Typography sx={myAccountStyles.username}>
            @{data.username}
          </Typography>
        </Box>
        {!editing ? (
          <Button
            variant="contained"
            color="primary"
            startIcon={<MdEdit />}
            onClick={startEditing}
            sx={myAccountStyles.editBtn}
          >
            Edit profile
          </Button>
        ) : null}
      </Box>

      <Divider sx={myAccountStyles.divider} />

      {!editing ? (
        <Box sx={myAccountStyles.infoGrid}>
          <InfoRow
            icon={<MdPerson size={20} />}
            label="First name"
            value={data.firstName}
          />
          <InfoRow
            icon={<MdPerson size={20} />}
            label="Last name"
            value={data.lastName}
          />
          <InfoRow
            icon={<MdEmail size={20} />}
            label="Email"
            value={data.email}
          />
          <InfoRow
            icon={<MdBadge size={20} />}
            label="Phone number"
            value={data.phoneNumber}
          />
          <InfoRow
            icon={<MdLocationCity size={20} />}
            label="Country"
            value={data.country}
          />
          <InfoRow
            icon={<MdLocationCity size={20} />}
            label="City"
            value={data.city}
          />
          <InfoRow
            icon={<MdCake size={20} />}
            label="Date of birth"
            value={data.dateOfBirth}
          />
        </Box>
      ) : (
        <Box sx={myAccountStyles.form}>
          <Box sx={myAccountStyles.formRow}>
            <FormField
              name="firstName"
              label="First name"
              value={form.firstName}
              onChange={updateField("firstName")}
              error={fieldErrors.firstName}
              startIcon={<MdPerson />}
            />
            <FormField
              name="lastName"
              label="Last name"
              value={form.lastName}
              onChange={updateField("lastName")}
              error={fieldErrors.lastName}
              startIcon={<MdPerson />}
            />
          </Box>

          <FormField
            name="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={updateField("email")}
            error={fieldErrors.email}
            startIcon={<MdEmail />}
          />

          <PhoneField
            dial={dial}
            number={phone}
            onDialChange={setDial}
            onNumberChange={setPhone}
            error={fieldErrors.phoneNumber}
          />

          <Box sx={myAccountStyles.formRow}>
            <CountrySelect
              name="country"
              value={form.country}
              onChange={updateField("country")}
              error={fieldErrors.country}
            />
            <FormField
              name="city"
              label="City"
              value={form.city}
              onChange={updateField("city")}
              error={fieldErrors.city}
              startIcon={<MdLocationCity />}
            />
          </Box>

          <FormField
            name="dateOfBirth"
            label="Date of birth"
            type="date"
            value={form.dateOfBirth}
            onChange={updateField("dateOfBirth")}
            error={fieldErrors.dateOfBirth}
            startIcon={<MdCake />}
          />

          <Box sx={myAccountStyles.actions}>
            <Button
              variant="text"
              color="inherit"
              startIcon={<MdClose />}
              onClick={cancelEditing}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              color="primary"
              startIcon={<MdSave />}
              onClick={handleSave}
              disabled={isSaving}
              sx={myAccountStyles.saveBtn}
            >
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
          </Box>
        </Box>
      )}
    </Container>
  );
};

export default MyAccount;
