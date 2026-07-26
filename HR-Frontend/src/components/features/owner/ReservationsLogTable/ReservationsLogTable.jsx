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
import { getStatusMeta } from "@/utils/reservationStatus";
import { formatCurrencyFull } from "@/utils/analyticsFormat";
import { reservationsLogTableStyles } from "@/components/features/owner/ReservationsLogTable/ReservationsLogTable.styles";
import { buildImageUrl } from "@/utils/imageUrl";

const formatDateTime = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ReservationsLogTable = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <Box sx={reservationsLogTableStyles.empty}>
        <Typography color="text.secondary">
          No reservations in this period.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={reservationsLogTableStyles.wrap}>
      <Table size="small" sx={reservationsLogTableStyles.table}>
        <TableHead>
          <TableRow>
            <TableCell>Guest</TableCell>
            <TableCell>Room type</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Total</TableCell>
            <TableCell align="right">Booked on</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {logs.map((log) => {
            const meta = getStatusMeta(log.status);
            return (
              <TableRow key={log.reservationId} hover>
                <TableCell>
                  <Box sx={reservationsLogTableStyles.guestCell}>
                    <Avatar
                      src={buildImageUrl(log.profileImage)}
                      sx={reservationsLogTableStyles.avatar}
                    >
                      {log.fullName.charAt(0).toUpperCase()}
                    </Avatar>
                    <Typography sx={reservationsLogTableStyles.guestName}>
                      {log.fullName}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>{log.roomType}</TableCell>
                <TableCell>
                  <Chip
                    label={meta.label}
                    color={meta.chip}
                    size="small"
                    sx={reservationsLogTableStyles.statusChip}
                  />
                </TableCell>
                <TableCell align="right">
                  <Typography sx={reservationsLogTableStyles.total}>
                    {formatCurrencyFull(log.totalPrice)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography sx={reservationsLogTableStyles.date}>
                    {formatDateTime(log.createdAt)}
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

export default ReservationsLogTable;
