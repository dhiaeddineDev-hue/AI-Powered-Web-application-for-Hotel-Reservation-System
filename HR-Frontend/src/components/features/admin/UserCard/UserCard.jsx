import {
  Box,
  Typography,
  Avatar,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";
import {
  MdVisibility,
  MdEdit,
  MdDelete,
  MdEmail,
  MdPhone,
  MdLocationOn,
} from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { userCardStyles } from "@/components/features/admin/UserCard/UserCard.styles";

const UserCard = ({ user, type, onView, onEdit, onDelete }) => {
  const u = user.user || {};
  const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim() || "User";
  const location = [user.city, user.country].filter(Boolean).join(", ");

  return (
    <Box sx={userCardStyles.card}>
      <Box sx={userCardStyles.head}>
        <Avatar src={buildImageUrl(u.profileImage)} sx={userCardStyles.avatar}>
          {fullName.charAt(0).toUpperCase()}
        </Avatar>
        <Box sx={userCardStyles.headText}>
          <Typography sx={userCardStyles.name}>{fullName}</Typography>
          {u.username ? (
            <Typography sx={userCardStyles.username}>@{u.username}</Typography>
          ) : null}
        </Box>
        <Chip
          label={type === "owner" ? "Owner" : "Guest"}
          size="small"
          sx={userCardStyles.typeChip(type)}
        />
      </Box>

      <Box sx={userCardStyles.meta}>
        {u.email ? (
          <Box sx={userCardStyles.metaItem}>
            <MdEmail size={15} />
            <Typography sx={userCardStyles.metaText}>{u.email}</Typography>
          </Box>
        ) : null}
        {u.phoneNumber ? (
          <Box sx={userCardStyles.metaItem}>
            <MdPhone size={15} />
            <Typography sx={userCardStyles.metaText}>
              {u.phoneNumber}
            </Typography>
          </Box>
        ) : null}
        {location ? (
          <Box sx={userCardStyles.metaItem}>
            <MdLocationOn size={15} />
            <Typography sx={userCardStyles.metaText}>{location}</Typography>
          </Box>
        ) : null}
      </Box>

      <Box sx={userCardStyles.actions}>
        <Tooltip title="View details">
          <IconButton size="small" color="primary" onClick={() => onView(user)}>
            <MdVisibility />
          </IconButton>
        </Tooltip>
        {type === "owner" ? (
          <Tooltip title="Edit owner">
            <IconButton
              size="small"
              color="secondary"
              onClick={() => onEdit(user)}
            >
              <MdEdit />
            </IconButton>
          </Tooltip>
        ) : null}
        <Tooltip title={`Delete ${type}`}>
          <IconButton size="small" color="error" onClick={() => onDelete(user)}>
            <MdDelete />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
};

export default UserCard;
