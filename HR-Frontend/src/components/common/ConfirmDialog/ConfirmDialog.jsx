import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress,
} from "@mui/material";
import { confirmDialogStyles } from "@/components/common/ConfirmDialog/ConfirmDialog.styles";

const ConfirmDialog = ({
  open,
  title = "Confirm action",
  description = "Are you sure you want to proceed?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmColor = "error",
  loading = false,
  onConfirm,
  onClose,
}) => {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ paper: { sx: confirmDialogStyles.paper } }}
    >
      <DialogTitle sx={confirmDialogStyles.title}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText sx={confirmDialogStyles.text}>
          {description}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={confirmDialogStyles.actions}>
        <Button onClick={onClose} disabled={loading} color="inherit">
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          color={confirmColor}
          variant="contained"
          disabled={loading}
          startIcon={
            loading ? <CircularProgress size={16} color="inherit" /> : null
          }
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
