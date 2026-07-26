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
  Tooltip,
} from "@mui/material";
import {
  MdPerson,
  MdEmail,
  MdBadge,
  MdLocationCity,
  MdEdit,
  MdPhotoCamera,
  MdSave,
  MdClose,
  MdVpnKey,
  MdVisibility,
  MdContentCopy,
  MdCheck,
} from "react-icons/md";
import {
  getOwner,
  updateOwner,
  selectSelectedOwner,
  selectOwnerError,
  selectOwnerFieldErrors,
  selectOwnerMessage,
  selectOwnerLoading,
  clearOwnerMessage,
} from "@/features/OwnerSlice";
import {
  selectAuthUser,
  selectAuthError,
  fetchMe,
  checkPassword,
  selectAuthLoading,
} from "@/features/AuthSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { buildImageUrl } from "@/utils/imageUrl";
import { DEFAULT_COUNTRY } from "@/utils/countries";
import FormField from "@/components/common/FormField/FormField";
import PhoneField from "@/components/common/PhoneField/PhoneField";
import CountrySelect from "@/components/common/CountrySelect/CountrySelect";
import AccessCodeDialog from "@/components/features/owner/AccessCodeDialog/AccessCodeDialog";
import { ownerAccountStyles } from "@/components/pages/owner/OwnerAccount/OwnerAccount.styles";

const REVEAL_SECONDS = 15;

const resolveUserId = (user) => user?.user?._id || user?._id || null;

const resolveOwnerData = (owner) => {
  if (!owner) return null;
  const user = owner.user || {};
  return {
    userId: user._id || owner.user,
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    username: user.username || "",
    phoneNumber: user.phoneNumber || "",
    profileImage: user.profileImage || "",
    country: owner.country || "",
    accessCode: owner.accessCode || "",
  };
};

const splitPhone = (full) => {
  if (!full) return { dial: DEFAULT_COUNTRY.dial, number: "" };
  const match = full.match(/^(\+\d{1,4})(.*)$/);
  if (match) return { dial: match[1], number: match[2] };
  return { dial: DEFAULT_COUNTRY.dial, number: full };
};

const maskCode = (code) => {
  if (!code) return "••••-••••-••••-••••";
  const parts = code.split("-");
  return parts
    .map((part, i) => (i === 0 ? part : "•".repeat(part.length)))
    .join("-");
};

const InfoRow = ({ icon, label, value }) => (
  <Box sx={ownerAccountStyles.infoRow}>
    <Box sx={ownerAccountStyles.infoIcon}>{icon}</Box>
    <Box>
      <Typography sx={ownerAccountStyles.infoLabel}>{label}</Typography>
      <Typography sx={ownerAccountStyles.infoValue}>{value || "—"}</Typography>
    </Box>
  </Box>
);

const OwnerAccount = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const fileInputRef = useRef(null);
  const revealTimer = useRef(null);

  const authUser = useSelector(selectAuthUser);
  const errorCheckPassword = useSelector(selectAuthError);
  const owner = useSelector(selectSelectedOwner);
  const error = useSelector(selectOwnerError);
  const fieldErrors = useSelector(selectOwnerFieldErrors);
  const message = useSelector(selectOwnerMessage);
  const isLoading = useSelector(selectOwnerLoading("owners/getOwner"));
  const isSaving = useSelector(selectOwnerLoading("owners/updateOwner"));
  const isChecking = useSelector(selectAuthLoading("auth/checkPassword"));
  const userId = useMemo(() => resolveUserId(authUser), [authUser]);
  const data = useMemo(() => resolveOwnerData(owner), [owner]);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [dial, setDial] = useState(DEFAULT_COUNTRY.dial);
  const [phone, setPhone] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [pwDialogOpen, setPwDialogOpen] = useState(false);
  const [codeRevealed, setCodeRevealed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (userId) dispatch(getOwner(userId));
  }, [dispatch, userId]);

  useEffect(() => {
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) {
      snackbar.success(message);
      dispatch(clearOwnerMessage());
      setEditing(false);
      setImageFile(null);
      setImagePreview("");
      if (userId) {
        dispatch(getOwner(userId));
        dispatch(fetchMe());
      }
    }
  }, [message, dispatch, snackbar, userId]);

  useEffect(() => {
    return () => {
      if (revealTimer.current) clearInterval(revealTimer.current);
    };
  }, []);

  const startReveal = () => {
    setCodeRevealed(true);
    setCountdown(REVEAL_SECONDS);
    if (revealTimer.current) clearInterval(revealTimer.current);
    revealTimer.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(revealTimer.current);
          setCodeRevealed(false);
          setCopied(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleVerifyPassword = async (password) => {
    try {
      const result = await dispatch(
        checkPassword({ userId, password }),
      ).unwrap();
      if (result.canShowAC) {
        setPwDialogOpen(false);
        startReveal();
      } else {
        snackbar.error(errorCheckPassword);
      }
    } catch (err) {
      snackbar.error(err?.message || errorCheckPassword);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.accessCode);
      setCopied(true);
    } catch {
      snackbar.error("Unable to copy");
    }
  };

  const startEditing = () => {
    if (!data) return;
    setForm({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      country: data.country,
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
    const ownerData = {
      country: form.country,
    };

    const formData = new FormData();
    formData.append("userData", JSON.stringify(userData));
    formData.append("ownerData", JSON.stringify(ownerData));
    if (imageFile) formData.append("profileImage", imageFile);

    dispatch(updateOwner({ userId, formData }));
  };

  if (isLoading && !data) {
    return (
      <Container maxWidth="md" sx={ownerAccountStyles.page}>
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
      <Container maxWidth="md" sx={ownerAccountStyles.page}>
        <Typography color="text.secondary">
          Unable to load your account information.
        </Typography>
      </Container>
    );
  }

  const displayImage = imagePreview || buildImageUrl(data.profileImage);
  const fullName = `${data.firstName} ${data.lastName}`.trim();

  return (
    <Container maxWidth="md" sx={ownerAccountStyles.page}>
      <Box sx={ownerAccountStyles.header}>
        <Box sx={ownerAccountStyles.avatarWrap}>
          <Avatar src={displayImage} sx={ownerAccountStyles.avatar}>
            {(data.firstName || "U").charAt(0).toUpperCase()}
          </Avatar>
          {editing ? (
            <>
              <IconButton
                sx={ownerAccountStyles.cameraBtn}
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
        <Box sx={ownerAccountStyles.headerText}>
          <Typography variant="h5" sx={ownerAccountStyles.name}>
            {fullName || data.username}
          </Typography>
          <Typography sx={ownerAccountStyles.username}>
            @{data.username}
          </Typography>
        </Box>
        {!editing ? (
          <Button
            variant="contained"
            color="primary"
            startIcon={<MdEdit />}
            onClick={startEditing}
            sx={ownerAccountStyles.editBtn}
          >
            Edit profile
          </Button>
        ) : null}
      </Box>

      <Divider sx={ownerAccountStyles.divider} />

      <Box sx={ownerAccountStyles.accessCodePanel}>
        <Box sx={ownerAccountStyles.accessCodeHead}>
          <Box sx={ownerAccountStyles.accessCodeTitle}>
            <MdVpnKey size={20} />
            <Box>
              <Typography sx={ownerAccountStyles.accessCodeLabel}>
                Access code
              </Typography>
              <Typography sx={ownerAccountStyles.accessCodeHint}>
                Your private code for two-step sign-in. Keep it secret.
              </Typography>
            </Box>
          </Box>
          {codeRevealed ? (
            <Box sx={ownerAccountStyles.countdownChip}>
              Hides in {countdown}s
            </Box>
          ) : null}
        </Box>

        <Box sx={ownerAccountStyles.accessCodeRow}>
          <Typography sx={ownerAccountStyles.accessCodeValue(codeRevealed)}>
            {codeRevealed ? data.accessCode : maskCode(data.accessCode)}
          </Typography>
          {codeRevealed ? (
            <Tooltip title={copied ? "Copied" : "Copy code"}>
              <IconButton
                onClick={handleCopy}
                color={copied ? "success" : "default"}
              >
                {copied ? <MdCheck /> : <MdContentCopy />}
              </IconButton>
            </Tooltip>
          ) : (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<MdVisibility />}
              onClick={() => setPwDialogOpen(true)}
            >
              Reveal
            </Button>
          )}
        </Box>
      </Box>

      <Divider sx={ownerAccountStyles.divider} />

      {!editing ? (
        <Box sx={ownerAccountStyles.infoGrid}>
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
        </Box>
      ) : (
        <Box sx={ownerAccountStyles.form}>
          <Box sx={ownerAccountStyles.formRow}>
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

          <CountrySelect
            name="country"
            value={form.country}
            onChange={updateField("country")}
            error={fieldErrors.country}
          />

          <Box sx={ownerAccountStyles.actions}>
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
            >
              {isSaving ? "Saving..." : "Save changes"}
            </Button>
          </Box>
        </Box>
      )}

      <AccessCodeDialog
        open={pwDialogOpen}
        isChecking={isChecking}
        onClose={() => setPwDialogOpen(false)}
        onConfirm={handleVerifyPassword}
      />
    </Container>
  );
};

export default OwnerAccount;
