"use client";

import { SimpleImpressiveSnackbar } from "@/app/ui/components/shared/Snackbar";
import { createContext, useContext, useState } from "react";

type SnackbarState = {
  open: boolean;
  message: string;
  severity: "success" | "error" | "info" | "warning";
};

const SnackbarContext = createContext<any>(null);

export function SnackbarProvider({ children }: { children: React.ReactNode }) {
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: "",
    severity: "info",
  });

  return (
    <SnackbarContext.Provider value={{ setSnackbar }}>
      {children}
      <SimpleImpressiveSnackbar snackbar={snackbar} setSnackbar={setSnackbar} />
    </SnackbarContext.Provider>
  );
}

export const useSnackbar = () => useContext(SnackbarContext);
