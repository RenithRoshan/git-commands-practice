"use client";

import { Dialog, DialogContent, Slide, Fade } from "@mui/material";
import { forwardRef } from "react";
import type { TransitionProps } from "@mui/material/transitions";
import { useEffect, useState } from "react";
import { ArrowLeft, Search, X, CheckCheck } from "lucide-react";
import GoogleMapPicker from "../GoogleMapPicker";
import { CustomButton } from "../alert/CustomButton";
import { getAddressFromLatLng, parseAddress } from "@/lib/maps/geocode";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import { MapPickerContent } from "./MapPickerContent";

type LatLng = {
  lat: number;
  lng: number;
};

export interface PickedLocationProps {
  lat: number;
  lng: number;
  rawFullAddress?: string;
  fullAddress?: string;
  city?: string;
  area?: string;
  state?: string;
  pincode?: string;
  country?: string;
  landmark?: string;
}

type MapPickerDialogProps = {
  open: boolean;
  onClose: () => void;
  setPickedLocation?: (loc: PickedLocationProps) => void;
  initialLocation?: LatLng | null;
  initialInputValue?: string;
};

const SlideUpTransition = forwardRef(function SlideUpTransition(
  props: TransitionProps & { children: React.ReactElement },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

export const MapPickerDialog = ({
  open,
  onClose,
  setPickedLocation,
  initialLocation,
  initialInputValue = "",
}: MapPickerDialogProps) => {
  const isMobile = useMediaQuery(breakpoints.mobile);

  useEffect(() => {
    if (!open) return;

    // Push fake history state
    window.history.pushState({ mapDialog: true }, "");

    const handlePopState = () => {
      onClose();
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [open]);

  const handleClose = () => {
    onClose();

    if (window.history.state?.mapDialog) {
      window.history.back();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={(_, reason) => {
        if (reason === "backdropClick") return;
        handleClose();
      }}
      fullScreen={isMobile}
      maxWidth="sm"
      fullWidth
      TransitionComponent={isMobile ? SlideUpTransition : Fade}
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 4,
          height: isMobile ? "100%" : "85vh",
          width: isMobile ? "100%" : "70vw",
          maxWidth: "100%",
          overflow: "hidden",
          touchAction: "pan-y",
        },
      }}
    >
      <DialogContent
        sx={{
          p: 0,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <MapPickerContent
          isFullPage={isMobile}
          onClose={onClose}
          initialInputValue={initialInputValue}
          initialLocation={initialLocation}
          setPickedLocation={setPickedLocation}
        />
      </DialogContent>
    </Dialog>
  );
};