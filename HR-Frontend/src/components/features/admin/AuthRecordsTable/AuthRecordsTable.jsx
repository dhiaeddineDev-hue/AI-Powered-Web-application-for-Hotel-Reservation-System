import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
  Avatar,
} from "@mui/material";
import { MdLogin, MdLogout, MdPersonAdd } from "react-icons/md";
import { buildImageUrl } from "@/utils/imageUrl";
import { authRecordsTableStyles } from "@/components/features/admin/AuthRecordsTable/AuthRecordsTable.styles";

const STATUS_META = {
  signUp: { label: "Sign up", color: "#2E6F95", icon: MdPersonAdd },
  login: { label: "Login", color: "#1A8754", icon: MdLogin },
  logout: { label: "Logout", color: "#9CA3AF", icon: MdLogout },
};

const TYPE_COLORS = {
  admin: "#C9A24B",
  owner: "#2E6F95",
  guest: "#6B8F71",
};

const formatDateTime = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const isHttp = (src) => /^https?:\/\//.test(src || "");

const AuthRecordsTable = ({ records }) => {
  if (!records || records.length === 0) {
    return (
      <Box sx={authRecordsTableStyles.empty}>
        <Typography color="text.secondary">
          No authentication records yet.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={authRecordsTableStyles.wrap}>
      <Table size="small" sx={authRecordsTableStyles.table}>
        <TableHead>
          <TableRow>
            <TableCell>User</TableCell>
            <TableCell>Type</TableCell>
            <TableCell>Action</TableCell>
            <TableCell align="right">When</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {records.map((rec) => {
            const meta = STATUS_META[rec.status] || STATUS_META.login;
            const Icon = meta.icon;
            const avatarSrc = isHttp(rec.profileImage)
              ? rec.profileImage
              : buildImageUrl(rec.profileImage);
            return (
              <TableRow key={rec.recordId} hover>
                <TableCell>
                  <Box sx={authRecordsTableStyles.userCell}>
                    <Avatar src={avatarSrc} sx={authRecordsTableStyles.avatar}>
                      {rec.fullName.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={authRecordsTableStyles.userText}>
                      <Typography sx={authRecordsTableStyles.userName}>
                        {rec.fullName}
                      </Typography>
                      <Typography sx={authRecordsTableStyles.userEmail}>
                        {rec.email}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={rec.userType}
                    size="small"
                    sx={authRecordsTableStyles.typeChip(
                      TYPE_COLORS[rec.userType] || "#9CA3AF",
                    )}
                  />
                </TableCell>
                <TableCell>
                  <Box sx={authRecordsTableStyles.action(meta.color)}>
                    <Icon size={16} />
                    <Typography sx={authRecordsTableStyles.actionText}>
                      {meta.label}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell align="right">
                  <Typography sx={authRecordsTableStyles.date}>
                    {formatDateTime(rec.createdAt)}
                  </Typography>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
};

export default AuthRecordsTable;
