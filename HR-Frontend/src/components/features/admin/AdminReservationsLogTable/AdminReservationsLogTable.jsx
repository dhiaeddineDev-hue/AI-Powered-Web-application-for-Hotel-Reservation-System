import {
  Box,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  Chip,
} from "@mui/material";
import { getStatusMeta } from "@/utils/reservationStatus";
import { formatCurrencyFull } from "@/utils/analyticsFormat";
import { adminReservationsLogTableStyles } from "@/components/features/admin/AdminReservationsLogTable/AdminReservationsLogTable.styles";

const formatDate = (value) => {
  if (!value) return "—";
  return new Date(value).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AdminReservationsLogTable = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <Box sx={adminReservationsLogTableStyles.empty}>
        <Typography color="text.secondary">
          No reservations in this period.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={adminReservationsLogTableStyles.wrap}>
      <Table size="small" sx={adminReservationsLogTableStyles.table}>
        <TableHead>
          <TableRow>
            <TableCell>Guest</TableCell>
            <TableCell>Hotel</TableCell>
            <TableCell>Owner</TableCell>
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
                  <Typography sx={adminReservationsLogTableStyles.strong}>
                    {log.guestName}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography sx={adminReservationsLogTableStyles.cell}>
                    {log.hotel}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography sx={adminReservationsLogTableStyles.muted}>
                    {log.ownerName}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={meta.label}
                    color={meta.chip}
                    size="small"
                    sx={adminReservationsLogTableStyles.statusChip}
                  />
                </TableCell>
                <TableCell align="right">
                  <Typography sx={adminReservationsLogTableStyles.strong}>
                    {formatCurrencyFull(log.totalPrice)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <Typography sx={adminReservationsLogTableStyles.date}>
                    {formatDate(log.createdAt)}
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

export default AdminReservationsLogTable;
