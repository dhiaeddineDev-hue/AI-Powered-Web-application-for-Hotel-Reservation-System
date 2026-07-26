import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  Avatar,
  IconButton,
  Chip,
  Divider,
} from "@mui/material";
import {
  MdClose,
  MdPerson,
  MdEmail,
  MdPhone,
  MdLocationOn,
  MdLocationCity,
  MdCake,
  MdBadge,
} from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { userDetailsDialogStyles } from "@/components/features/admin/UserDetailsDialog/UserDetailsDialog.styles";

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const Row = ({ icon, label, value }) => (
  <Box sx={userDetailsDialogStyles.row}>
    <Box sx={userDetailsDialogStyles.rowIcon}>{icon}</Box>
    <Box>
      <Typography sx={userDetailsDialogStyles.rowLabel}>{label}</Typography>
      <Typography sx={userDetailsDialogStyles.rowValue}>
        {value || "—"}
      </Typography>
    </Box>
  </Box>
);

const UserDetailsDialog = ({ open, user, type, onClose }) => {
  if (!user) return null;
  const u = user.user || {};
  const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim() || "User";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: userDetailsDialogStyles.paper } }}
    >
      <DialogTitle sx={userDetailsDialogStyles.title}>
        <Typography sx={userDetailsDialogStyles.titleText}>
          {type === "owner" ? "Owner details" : "Guest details"}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={userDetailsDialogStyles.content}>
        <Box sx={userDetailsDialogStyles.header}>
          <Avatar
            src={buildImageUrl(u.profileImage)}
            sx={userDetailsDialogStyles.avatar}
          >
            {fullName.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography sx={userDetailsDialogStyles.name}>
              {fullName}
            </Typography>
            {u.username ? (
              <Typography sx={userDetailsDialogStyles.username}>
                @{u.username}
              </Typography>
            ) : null}
            <Chip
              label={type === "owner" ? "Owner" : "Guest"}
              size="small"
              sx={userDetailsDialogStyles.typeChip(type)}
            />
          </Box>
        </Box>

        <Divider sx={userDetailsDialogStyles.divider} />

        <Box sx={userDetailsDialogStyles.grid}>
          <Row
            icon={<MdPerson size={18} />}
            label="Full name"
            value={fullName}
          />
          <Row
            icon={<MdBadge size={18} />}
            label="Username"
            value={u.username}
          />
          <Row icon={<MdEmail size={18} />} label="Email" value={u.email} />
          <Row
            icon={<MdPhone size={18} />}
            label="Phone"
            value={u.phoneNumber}
          />
          <Row
            icon={<MdLocationOn size={18} />}
            label="Country"
            value={user.country}
          />
          {type === "guest" ? (
            <>
              <Row
                icon={<MdLocationCity size={18} />}
                label="City"
                value={user.city}
              />
              <Row
                icon={<MdCake size={18} />}
                label="Date of birth"
                value={user.dateOfBirth ? formatDate(user.dateOfBirth) : "—"}
              />
            </>
          ) : null}
          <Row
            icon={<MdPerson size={18} />}
            label="Joined"
            value={formatDate(user.createdAt || u.createdAt)}
          />
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default UserDetailsDialog;
