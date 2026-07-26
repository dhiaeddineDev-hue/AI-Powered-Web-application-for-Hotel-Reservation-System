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
  InputAdornment,
} from "@mui/material";
import {
  MdClose,
  MdLock,
  MdVisibility,
  MdVisibilityOff,
  MdShield,
} from "react-icons/md";
import { accessCodeDialogStyles } from "@/components/features/owner/AccessCodeDialog/AccessCodeDialog.styles";

const AccessCodeDialog = ({ open, isChecking, onClose, onConfirm }) => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (open) {
      setPassword("");
      setShowPassword(false);
    }
  }, [open]);

  const handleConfirm = () => {
    if (password.trim()) onConfirm(password);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      slotProps={{ paper: { sx: accessCodeDialogStyles.paper } }}
    >
      <DialogTitle sx={accessCodeDialogStyles.title}>
        <Box sx={accessCodeDialogStyles.titleMain}>
          <MdShield size={22} />
          <Typography sx={accessCodeDialogStyles.titleText}>
            Verify your identity
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <MdClose />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={accessCodeDialogStyles.content}>
        <Typography sx={accessCodeDialogStyles.hint}>
          Enter your password to reveal your access code. It will be visible for
          15 seconds.
        </Typography>
        <TextField
          type={showPassword ? "text" : "password"}
          label="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              handleConfirm();
            }
          }}
          fullWidth
          autoFocus
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <MdLock />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword((prev) => !prev)}
                    edge="end"
                    size="small"
                  >
                    {showPassword ? <MdVisibility /> : <MdVisibilityOff />}
                  </IconButton>
                </InputAdornment>
              ),
            },
          }}
        />
      </DialogContent>

      <DialogActions sx={accessCodeDialogStyles.actions}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleConfirm}
          disabled={!password.trim() || isChecking}
        >
          {isChecking ? "Verifying..." : "Reveal code"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AccessCodeDialog;
