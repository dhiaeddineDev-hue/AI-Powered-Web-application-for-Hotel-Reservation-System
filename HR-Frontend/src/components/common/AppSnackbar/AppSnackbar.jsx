import { Snackbar, Alert, Slide } from "@mui/material";
import { MdCheckCircle, MdError, MdWarning, MdInfo } from "react-icons/md";
import { snackbarStyles } from "@/components/common/AppSnackbar/AppSnackbar.styles";

const iconMap = {
  success: <MdCheckCircle size={22} />,
  error: <MdError size={22} />,
  warning: <MdWarning size={22} />,
  info: <MdInfo size={22} />,
};

const SlideTransition = (props) => <Slide {...props} direction="down" />;

const AppSnackbar = ({ open, message, severity, onClose }) => {
  return (
    <Snackbar
      open={open}
      autoHideDuration={10000}
      onClose={(event, reason) => {
        if (reason === "clickaway") return;
        onClose();
      }}
      anchorOrigin={{ vertical: "top", horizontal: "center" }}
      TransitionComponent={SlideTransition}
      sx={snackbarStyles.snackbar}
    >
      <Alert
        onClose={onClose}
        severity={severity}
        variant="filled"
        icon={iconMap[severity]}
        sx={snackbarStyles.alert}
      >
        {message}
      </Alert>
    </Snackbar>
  );
};

export default AppSnackbar;
