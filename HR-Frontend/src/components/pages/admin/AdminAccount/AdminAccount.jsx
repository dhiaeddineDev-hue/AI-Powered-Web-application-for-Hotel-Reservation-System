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
  Chip,
} from "@mui/material";
import {
  MdPerson,
  MdEmail,
  MdBadge,
  MdEdit,
  MdPhotoCamera,
  MdSave,
  MdClose,
  MdVpnKey,
  MdVisibility,
  MdContentCopy,
  MdCheck,
  MdShield,
} from "react-icons/md";
import {
  updateAdmin,
  selectAdminError,
  selectAdminFieldErrors,
  selectAdminMessage,
  selectAdminLoading,
  clearAdminMessage,
} from "@/features/AdminSlice";
import {
  selectAuthUser,
  fetchMe,
  checkPassword,
  selectAuthLoading,
  selectAuthError,
} from "@/features/AuthSlice";
import { useSnackbar } from "@/hooks/useSnackbar";
import { buildImageUrl } from "@/utils/imageUrl";
import { DEFAULT_COUNTRY } from "@/utils/countries";
import FormField from "@/components/common/FormField/FormField";
import PhoneField from "@/components/common/PhoneField/PhoneField";
import AccessCodeDialog from "@/components/features/owner/AccessCodeDialog/AccessCodeDialog";
import { adminAccountStyles } from "@/components/pages/admin/AdminAccount/AdminAccount.styles";

const REVEAL_SECONDS = 15;

const resolveUserId = (user) => user?.user?._id || user?._id || null;

const pick = (layers, key) => {
  for (const layer of layers) {
    if (
      layer &&
      layer[key] !== undefined &&
      layer[key] !== null &&
      layer[key] !== ""
    ) {
      return layer[key];
    }
  }
  return "";
};

const resolveAdminData = (admin) => {
  if (!admin) return null;
  console.log("admin", admin);
  const user = admin.user || {};
  return {
    userId: user._id || admin.user,
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    username: user.username || "",
    phoneNumber: user.phoneNumber || "",
    profileImage: user.profileImage || "",
    country: admin.country || "",
    accessCode: admin.accessCode || "",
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
  <Box sx={adminAccountStyles.infoRow}>
    <Box sx={adminAccountStyles.infoIcon}>{icon}</Box>
    <Box>
      <Typography sx={adminAccountStyles.infoLabel}>{label}</Typography>
      <Typography sx={adminAccountStyles.infoValue}>{value || "—"}</Typography>
    </Box>
  </Box>
);

const AdminAccount = () => {
  const dispatch = useDispatch();
  const snackbar = useSnackbar();
  const fileInputRef = useRef(null);
  const revealTimer = useRef(null);

  const authUser = useSelector(selectAuthUser);
  const errorCheckPassword = useSelector(selectAuthError);
  const error = useSelector(selectAdminError);
  const fieldErrors = useSelector(selectAdminFieldErrors);
  const message = useSelector(selectAdminMessage);
  const isSaving = useSelector(selectAdminLoading("admin/updateAdmin"));
  const isChecking = useSelector(selectAuthLoading("auth/checkPassword"));

  const userId = useMemo(() => resolveUserId(authUser), [authUser]);
  const data = useMemo(() => resolveAdminData(authUser), [authUser, authUser]);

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
    if (error) snackbar.error(error);
  }, [error, snackbar]);

  useEffect(() => {
    if (message) {
      snackbar.success(message);
      dispatch(clearAdminMessage());
      setEditing(false);
      setImageFile(null);
      setImagePreview("");
      dispatch(fetchMe());
    }
  }, [message, dispatch, snackbar]);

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
      snackbar.success("Access code copied");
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

    const formData = new FormData();
    formData.append("userData", JSON.stringify(userData));
    formData.append("adminData", JSON.stringify({}));
    if (imageFile) formData.append("profileImage", imageFile);

    dispatch(updateAdmin({ userId: data.userId || userId, formData }));
  };

  if (!data.firstName && !data.username && !data.email) {
    return (
      <Container maxWidth="md" sx={adminAccountStyles.page}>
        <Skeleton variant="rounded" height={180} sx={{ borderRadius: 3 }} />
        <Skeleton
          variant="rounded"
          height={320}
          sx={{ mt: 3, borderRadius: 3 }}
        />
      </Container>
    );
  }

  const displayImage = imagePreview || buildImageUrl(data.profileImage);
  const fullName = `${data.firstName} ${data.lastName}`.trim();

  return (
    <Container maxWidth="md" sx={adminAccountStyles.page}>
      <Box sx={adminAccountStyles.header}>
        <Box sx={adminAccountStyles.avatarWrap}>
          <Avatar src={displayImage} sx={adminAccountStyles.avatar}>
            {(data.firstName || "A").charAt(0).toUpperCase()}
          </Avatar>
          {editing ? (
            <>
              <IconButton
                sx={adminAccountStyles.cameraBtn}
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
        <Box sx={adminAccountStyles.headerText}>
          <Box sx={adminAccountStyles.nameRow}>
            <Typography variant="h5" sx={adminAccountStyles.name}>
              {fullName || data.username}
            </Typography>
            <Chip
              icon={<MdShield size={15} />}
              label={data.role === "super_admin" ? "Super Admin" : "Admin"}
              size="small"
              sx={adminAccountStyles.roleChip}
            />
          </Box>
          <Typography sx={adminAccountStyles.username}>
            @{data.username}
          </Typography>
        </Box>
        {!editing ? (
          <Button
            variant="contained"
            color="primary"
            startIcon={<MdEdit />}
            onClick={startEditing}
            sx={adminAccountStyles.editBtn}
          >
            Edit profile
          </Button>
        ) : null}
      </Box>

      <Divider sx={adminAccountStyles.divider} />

      {data.accessCode ? (
        <>
          <Box sx={adminAccountStyles.accessCodePanel}>
            <Box sx={adminAccountStyles.accessCodeHead}>
              <Box sx={adminAccountStyles.accessCodeTitle}>
                <MdVpnKey size={20} />
                <Box>
                  <Typography sx={adminAccountStyles.accessCodeLabel}>
                    Access code
                  </Typography>
                  <Typography sx={adminAccountStyles.accessCodeHint}>
                    Your private code for two-step sign-in. Keep it secret.
                  </Typography>
                </Box>
              </Box>
              {codeRevealed ? (
                <Box sx={adminAccountStyles.countdownChip}>
                  Hides in {countdown}s
                </Box>
              ) : null}
            </Box>

            <Box sx={adminAccountStyles.accessCodeRow}>
              <Typography sx={adminAccountStyles.accessCodeValue(codeRevealed)}>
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

          <Divider sx={adminAccountStyles.divider} />
        </>
      ) : null}

      {!editing ? (
        <Box sx={adminAccountStyles.infoGrid}>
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
            icon={<MdShield size={20} />}
            label="Role"
            value={data.role === "super_admin" ? "Super Admin" : "Admin"}
          />
        </Box>
      ) : (
        <Box sx={adminAccountStyles.form}>
          <Box sx={adminAccountStyles.formRow}>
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

          <Box sx={adminAccountStyles.actions}>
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
              sx={adminAccountStyles.saveBtn}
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

export default AdminAccount;
