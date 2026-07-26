import {
  Dialog,
  DialogContent,
  DialogActions,
  Typography,
  Button,
  Box,
  IconButton,
} from "@mui/material";
import { MdClose, MdLock } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { authDialogStyles } from "@/components/common/AuthGuardDialog/AuthGuardDialog.styles";
import { LockBadge } from "@/components/common/AuthGuardDialog/AuthGuardDialog.styled";

const AuthGuardDialog = ({ open, onClose }) => {
  const navigate = useNavigate();

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ paper: { sx: authDialogStyles.paper } }}
    >
      <IconButton onClick={onClose} sx={authDialogStyles.closeButton}>
        <MdClose />
      </IconButton>

      <DialogContent sx={authDialogStyles.content}>
        <LockBadge>
          <MdLock size={30} />
        </LockBadge>
        <Typography variant="h5" sx={authDialogStyles.title}>
          Sign in required
        </Typography>
        <Typography variant="body2" sx={authDialogStyles.subtitle}>
          You need an account to continue. Log in to your account or create a
          new one to access this feature.
        </Typography>
      </DialogContent>

      <DialogActions sx={authDialogStyles.actions}>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={() => goTo("/login")}
        >
          Log In
        </Button>
        <Button
          variant="outlined"
          color="secondary"
          fullWidth
          onClick={() => goTo("/signup")}
        >
          Sign Up
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AuthGuardDialog;