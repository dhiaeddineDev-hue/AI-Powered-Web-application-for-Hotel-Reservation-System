import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  IconButton,
  Button,
  Avatar,
} from "@mui/material";
import {
  MdClose,
  MdPhotoCamera,
  MdPerson,
  MdEmail,
  MdLock,
  MdBadge,
} from "react-icons/md";
import FormField from "@/components/common/FormField/FormField";
import PhoneField from "@/components/common/PhoneField/PhoneField";
import CountrySelect from "@/components/common/CountrySelect/CountrySelect";
import { buildImageUrl } from "@/utils/imageUrl";
import { DEFAULT_COUNTRY } from "@/utils/countries";
import { ownerFormDialogStyles } from "@/components/features/admin/OwnerFormDialog/OwnerFormDialog.styles";

const emptyForm = {
  firstName: "",
  lastName: "",
  email: "",
  username: "",
  password: "",
  confirmPassword: "",
  country: "",
};

const splitPhone = (full) => {
  if (!full) return { dial: DEFAULT_COUNTRY.dial, number: "" };
  const match = full.match(/^(\+\d{1,4})(.*)$/);
  if (match) return { dial: match[1], number: match[2] };
  return { dial: DEFAULT_COUNTRY.dial, number: full };
};

const OwnerFormDialog = ({
  open,
  mode = "create",
  owner,
  fieldErrors,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const fileInputRef = useRef(null);
  const [form, setForm] = useState(emptyForm);
  const [dial, setDial] = useState(DEFAULT_COUNTRY.dial);
  const [phone, setPhone] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const isCreate = mode === "create";

  useEffect(() => {
    if (!open) return;
    if (owner) {
      const u = owner.user || {};
      setForm({
        firstName: u.firstName || "",
        lastName: u.lastName || "",
        email: u.email || "",
        username: u.username || "",
        password: "",
        confirmPassword: "",
        country: owner.country || "",
      });
      const split = splitPhone(u.phoneNumber);
      setDial(split.dial);
      setPhone(split.number);
    } else {
      setForm(emptyForm);
      setDial(DEFAULT_COUNTRY.dial);
      setPhone("");
    }
    setImageFile(null);
    setImagePreview("");
    setConfirmError("");
  }, [open, owner]);

  const update = (key) => (event) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleImagePick = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = () => {
    if (isCreate && form.password !== form.confirmPassword) {
      setConfirmError("Passwords do not match");
      return;
    }
    setConfirmError("");
    onSubmit({
      mode,
      userId: owner?.user?._id || owner?.user || owner?._id,
      userData: {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        username: form.username,
        ...(isCreate ? { password: form.password } : {}),
        phoneNumber: `${dial}${phone}`,
      },
      ownerData: { country: form.country },
      imageFile: isCreate ? null : imageFile,
    });
  };

  const currentImage =
    imagePreview || (owner ? buildImageUrl(owner.user?.profileImage) : "");
  const initial = (form.firstName || "O").charAt(0).toUpperCase();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: ownerFormDialogStyles.paper } }}
    >
      <DialogTitle sx={ownerFormDialogStyles.title}>
        <Typography sx={ownerFormDialogStyles.titleText}>
          {isCreate ? "Create owner" : "Edit owner"}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={ownerFormDialogStyles.content}>
        {!isCreate ? (
          <Box sx={ownerFormDialogStyles.avatarRow}>
            <Box sx={ownerFormDialogStyles.avatarWrap}>
              <Avatar src={currentImage} sx={ownerFormDialogStyles.avatar}>
                {initial}
              </Avatar>
              <IconButton
                sx={ownerFormDialogStyles.cameraBtn}
                onClick={() => fileInputRef.current?.click()}
              >
                <MdPhotoCamera size={16} />
              </IconButton>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                hidden
                onChange={handleImagePick}
              />
            </Box>
            <Typography sx={ownerFormDialogStyles.avatarHint}>
              Click the camera to change the photo
            </Typography>
          </Box>
        ) : null}

        <Box sx={ownerFormDialogStyles.row}>
          <FormField
            name="firstName"
            label="First name"
            value={form.firstName}
            onChange={update("firstName")}
            error={fieldErrors.firstName}
            startIcon={<MdPerson />}
          />
          <FormField
            name="lastName"
            label="Last name"
            value={form.lastName}
            onChange={update("lastName")}
            error={fieldErrors.lastName}
            startIcon={<MdPerson />}
          />
        </Box>

        <FormField
          name="email"
          label="Email"
          type="email"
          value={form.email}
          onChange={update("email")}
          error={fieldErrors.email}
          startIcon={<MdEmail />}
        />

        <FormField
          name="username"
          label="Username"
          value={form.username}
          onChange={update("username")}
          error={fieldErrors.username}
          startIcon={<MdBadge />}
        />

        {isCreate ? (
          <Box sx={ownerFormDialogStyles.row}>
            <FormField
              name="password"
              label="Password"
              type="password"
              value={form.password}
              onChange={update("password")}
              error={fieldErrors.password}
              startIcon={<MdLock />}
            />
            <FormField
              name="confirmPassword"
              label="Confirm password"
              type="password"
              value={form.confirmPassword}
              onChange={update("confirmPassword")}
              error={confirmError}
              startIcon={<MdLock />}
            />
          </Box>
        ) : null}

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
          onChange={update("country")}
          error={fieldErrors.country}
        />
      </DialogContent>

      <DialogActions sx={ownerFormDialogStyles.actions}>
        <Button onClick={onClose} color="inherit" disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={isSubmitting}
          sx={ownerFormDialogStyles.submitBtn}
        >
          {isSubmitting
            ? "Saving..."
            : isCreate
              ? "Create owner"
              : "Save changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default OwnerFormDialog;
