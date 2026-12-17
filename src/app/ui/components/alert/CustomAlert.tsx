"use client";
import AppColor from "@/lib/config/AppColors";
import Dialog from "./CustomDialog";
import { ColorScheme } from "@/types/BizInfo";
import React from "react";

interface Props {
  title?: string;
  contentChildren: React.ReactNode;
  open: boolean;
  acceptButtonText?: string;
  declinedButtonText?: string;
  showClose?: boolean;
  floatingClose?: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  colorScheme?: ColorScheme;
  errorMessage?: string | null;
  closeOnBackdrop?: boolean; // Add this
  acceptClass?: string;
  declineClass?: string;
}

const CustomAlert: React.FC<Props> = ({
  open,
  showClose = true,
  floatingClose = false,
  onClose,
  title,
  contentChildren,
  declinedButtonText,
  acceptButtonText,
  onConfirm,
  colorScheme,
  errorMessage,
  closeOnBackdrop = true,
  acceptClass,
  declineClass,
}) => {
  const dialogRef = React.useRef<HTMLDivElement>(null);

  // Disable background interaction when dialog is open
  React.useEffect(() => {
    if (open) {
      // Prevent body scroll
      document.body.style.overflow = "hidden";

      // Prevent all pointer events on body
      document.body.style.pointerEvents = "none";

      return () => {
        document.body.style.overflow = "";
        document.body.style.pointerEvents = "";
      };
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      style={{ pointerEvents: "auto" }} // Re-enable pointer events for dialog
    >
      <Dialog
        title={title}
        colorScheme={colorScheme}
        open={open}
        showClose={showClose}
        floatingClose={floatingClose}
        onClose={onClose}
        closeOnBackdrop={closeOnBackdrop}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <div
            className="w-full"
            style={{
              color: AppColor.mainFontColor,
              backgroundColor: AppColor.white,
            }}
          >
            {contentChildren}
          </div>

          {errorMessage && (
            <div className="px-8 mt-4">
              <div
                className="p-3 rounded-lg border"
                style={{
                  backgroundColor: "#FEE2E2",
                  borderColor: "#EF4444",
                  color: "#991B1B",
                }}
              >
                <p className="text-sm font-medium">{errorMessage}</p>
              </div>
            </div>
          )}

          <div className="flex w-full justify-center gap-4 p-2">
            {declinedButtonText && (
              <button
                type="button"
                onClick={onClose}
                className={`button mr-4 justify-center items-center font-semibold w-full px-4 py-2 btn-shimmer rounded-lg btn-border-remove ${declineClass}`}
              >
                {declinedButtonText}
              </button>
            )}

            {acceptButtonText && (
              <button
                type="submit"
                onClick={onConfirm}
                className={`button justify-center items-center font-semibold w-full px-4 py-2 btn-shimmer rounded-lg btn-primary-fill btn-border-remove ${acceptClass}`}
              >
                {acceptButtonText}
              </button>
            )}
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default CustomAlert;
