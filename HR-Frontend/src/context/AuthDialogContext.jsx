import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import AuthGuardDialog from "@/components/common/AuthGuardDialog/AuthGuardDialog";

const AuthDialogContext = createContext({
  openAuthDialog: () => {},
  closeAuthDialog: () => {},
});

export const AuthDialogProvider = ({ children }) => {
  const [open, setOpen] = useState(false);

  const openAuthDialog = useCallback(() => setOpen(true), []);
  const closeAuthDialog = useCallback(() => setOpen(false), []);

  const value = useMemo(
    () => ({ openAuthDialog, closeAuthDialog }),
    [openAuthDialog, closeAuthDialog],
  );

  return (
    <AuthDialogContext.Provider value={value}>
      {children}
      <AuthGuardDialog open={open} onClose={closeAuthDialog} />
    </AuthDialogContext.Provider>
  );
};

export const useAuthDialogContext = () => useContext(AuthDialogContext);
