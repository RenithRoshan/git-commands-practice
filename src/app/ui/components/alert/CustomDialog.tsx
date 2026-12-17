"use client";

import React, { useEffect } from "react";
import { ColorScheme } from "@/types/BizInfo";
import ExitIcon from "./ExitIcon";
import IconButton from "./IconButton";
import AppColor from "@/lib/config/AppColors";
import FloatingCloseButton from "../shared/FloatingCloseButton";
import { useMediaQuery } from "@mui/material";

interface Props {
  title?: string;
  children: React.ReactNode;
  open: boolean;
  showClose?: boolean;
  floatingClose?: boolean;
  onClose: () => void;
  colorScheme?: ColorScheme;
  closeOnBackdrop?: boolean;
  footer?: React.ReactNode; // 👈 add footer
}

const Dialog: React.FC<Props> = ({
  title,
  children,
  open,
  showClose = true,
  floatingClose = false,
  onClose,
  colorScheme,
  closeOnBackdrop = true,
  footer,
}) => {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

 React.useEffect(() => {
     if (!open) return;
 
     // Push a fake history entry when dialog opens
     window.history.pushState({ dialog: true }, "");
 
     const handlePopState = () => {
       onClose(); // close dialog instead of navigating
     };
 
     window.addEventListener("popstate", handlePopState);
 
     return () => {
       window.removeEventListener("popstate", handlePopState);
     };
   }, [open]);

  const handleClose = () => {
    // Remove fake history entry
    if (window.history.state?.dialog) {
      window.history.back();
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={closeOnBackdrop ? onClose : undefined}
    >
      <div
        className="relative w-full max-w-[550px] rounded-2xl shadow-xl flex flex-col"
        style={{
          backgroundColor: colorScheme?.background ?? AppColor.white,
          maxHeight: "90vh",
        }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        {(title || showClose) && (
          <div className="flex items-center justify-between px-4 pt-4 shrink-0">
            {title ? (
              <h2
                className="text-lg lg:text-xl font-bold"
                style={{ color: AppColor.primary }}
              >
                {title}
              </h2>
            ) : (
              <span />
            )}

            {showClose &&
              (floatingClose ? (
                <FloatingCloseButton
                  onClick={handleClose}
                  absoluteClass={"absolute -top-8 left-48 md:left-60"}
                />
              ) : (
                <IconButton onClick={handleClose} aria-label="Close dialog">
                  <ExitIcon iconColor={colorScheme?.onBackground ?? AppColor.black} />
                </IconButton>
              ))}
          </div>
        )}

        {/* Scrollable Content */}
        <div className="px-4 py-4 overflow-y-auto flex-1">{children}</div>

        {/* Fixed Footer */}
        {footer && (
          <div className="px-4 py-3 border-t shrink-0 bg-white rounded-b-2xl">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dialog;
