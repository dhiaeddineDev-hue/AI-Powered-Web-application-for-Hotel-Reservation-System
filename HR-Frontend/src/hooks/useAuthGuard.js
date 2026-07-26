import { useCallback } from "react";
import { useSelector } from "react-redux";
import { selectIsAuthenticated } from "@/features/AuthSlice";
import { useAuthDialogContext } from "@/context/AuthDialogContext";

export const useAuthGuard = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { openAuthDialog } = useAuthDialogContext();

  const requireAuth = useCallback(
    (action) => {
      if (!isAuthenticated) {
        openAuthDialog();
        return;
      }
      action();
    },
    [isAuthenticated, openAuthDialog],
  );

  return { isAuthenticated, requireAuth };
};
