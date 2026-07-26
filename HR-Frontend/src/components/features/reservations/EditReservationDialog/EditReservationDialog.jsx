import { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  TextField,
  IconButton,
  Button,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { MdClose, MdWork } from "react-icons/md";
import { editReservationDialogStyles } from "@/components/features/reservations/EditReservationDialog/EditReservationDialog.styles";
const todayISO = () => new Date().toISOString().slice(0, 10);
const toInputDate = (value) => {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
};
const EditReservationDialog = ({
  open,
  reservation,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const [form, setForm] = useState({
    checkInDate: "",
    checkOutDate: "",
    adults: 1,
    children: 0,
    numberOfRooms: 1,
    isForWork: false,
  });

  useEffect(() => {
    if (reservation) {
      setForm({
        checkInDate: toInputDate(reservation.checkInDate),
        checkOutDate: toInputDate(reservation.checkOutDate),
        adults: reservation.adults ?? 1,
        children: reservation.children ?? 0,
        numberOfRooms: reservation.numberOfRooms ?? 1,
        isForWork: reservation.isForWork ?? false,
      });
    }
  }, [reservation]);

  const update = (key) => (event) => {
    const value =
      key === "isForWork" ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    onSubmit({
      checkInDate: form.checkInDate,
      checkOutDate: form.checkOutDate,
      adults: Number(form.adults),
      children: Number(form.children),
      numberOfRooms: Number(form.numberOfRooms),
      isForWork: form.isForWork,
    });
  };

  const validDates =
    form.checkInDate &&
    form.checkOutDate &&
    new Date(form.checkOutDate) > new Date(form.checkInDate);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{ paper: { sx: editReservationDialogStyles.paper } }}
    >
      <DialogTitle sx={editReservationDialogStyles.title}>
        <Typography sx={editReservationDialogStyles.titleText}>
          Edit reservation
        </Typography>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={editReservationDialogStyles.content}>
        <Box sx={editReservationDialogStyles.row}>
          <TextField
            label="Check-in"
            type="date"
            value={form.checkInDate}
            onChange={update("checkInDate")}
            fullWidth
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: todayISO() },
            }}
          />
          <TextField
            label="Check-out"
            type="date"
            value={form.checkOutDate}
            onChange={update("checkOutDate")}
            fullWidth
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: todayISO() },
            }}
          />
        </Box>

        <Box sx={editReservationDialogStyles.row}>
          <TextField
            label="Adults"
            type="number"
            value={form.adults}
            onChange={update("adults")}
            fullWidth
            slotProps={{ htmlInput: { min: 1, max: 30 } }}
          />
          <TextField
            label="Children"
            type="number"
            value={form.children}
            onChange={update("children")}
            fullWidth
            slotProps={{ htmlInput: { min: 0, max: 10 } }}
          />
          <TextField
            label="Rooms"
            type="number"
            value={form.numberOfRooms}
            onChange={update("numberOfRooms")}
            fullWidth
            slotProps={{ htmlInput: { min: 1, max: 30 } }}
          />
        </Box>

        <Box sx={editReservationDialogStyles.workRow}>
          <Box sx={editReservationDialogStyles.workLabel}>
            <MdWork size={20} />
            <Typography>Travelling for work?</Typography>
          </Box>
          <FormControlLabel
            control={
              <Switch
                checked={form.isForWork}
                onChange={update("isForWork")}
                color="secondary"
              />
            }
            label={form.isForWork ? "Yes" : "No"}
            labelPlacement="start"
          />
        </Box>

        {!validDates ? (
          <Typography sx={editReservationDialogStyles.warning}>
            Check-out date must be after check-in date.
          </Typography>
        ) : null}
      </DialogContent>

      <DialogActions sx={editReservationDialogStyles.actions}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSubmit}
          disabled={!validDates || isSubmitting}
          sx={editReservationDialogStyles.submitBtn}
        >
          {isSubmitting ? "Saving..." : "Save changes"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default EditReservationDialog;
