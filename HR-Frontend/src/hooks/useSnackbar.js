import { useMemo } from "react";
import { useSnackbarContext } from "@/context/SnackbarContext";

export const useSnackbar = () => {
  const { showSnackbar, hideSnackbar } = useSnackbarContext();

  return useMemo(
    () => ({
      success: (message) => showSnackbar(message, "success"),
      error: (message) => showSnackbar(message, "error"),
      warning: (message) => showSnackbar(message, "warning"),
      info: (message) => showSnackbar(message, "info"),
      hide: hideSnackbar,
    }),
    [showSnackbar, hideSnackbar],
  );
};
