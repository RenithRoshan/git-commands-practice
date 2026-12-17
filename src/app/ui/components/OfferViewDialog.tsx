"use client";

import { Dialog, DialogContent } from "@mui/material";
import OfferContent from "./OfferContent";
import { BizInfo } from "@/types/BizInfo";

interface OfferViewDialogProps {
  bizData: BizInfo;
  isOpen: boolean;
  onClose: () => void;
  slug: string;
  campId: number;
}

export default function OfferViewDialog({
  bizData,
  isOpen,
  onClose,
  slug,
  campId,
}: OfferViewDialogProps) {
  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          display: "flex",
          flexDirection: "column",
          maxHeight: "92dvh", // ← clamps entire dialog to viewport
          overflow: "hidden",
        },
      }}
    >
      <DialogContent
        sx={{
          p: 0,
          display: "flex",
          flexDirection: "column",
          flex: "1 1 auto",
          minHeight: 0, // ← allows shrinking below content height
          overflow: "hidden", // ← NO scroll here; scroll lives inside cards
        }}
        className="!max-w-none bg-gradient-to-b from-[#e8f0ff] to-white"
      >
        <OfferContent
          bizData={bizData}
          slug={slug}
          campId={campId}
          onClose={onClose}
        />
      </DialogContent>
    </Dialog>
  );
}
