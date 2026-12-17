"use client";

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
  FormControl,
  TextField,
  Box,
  Typography,
  IconButton,
  Card,
  CardActionArea,
  Fade,
  Collapse,
  Stack,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Close as CloseIcon,
  Cancel as CancelIcon,
  CheckCircle as CheckIcon,
} from "@mui/icons-material";

const reasons = [
  { title: "Busy on Date/Time", code: 1 },
  { title: "Change of mind", code: 3 },
  { title: "Big Delay From Scheduled Time", code: 4 },
  { title: "No Response", code: 21 },
  { title: "Others", code: 0 },
];

interface BookingCancelDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reasonCode: number, comment?: string) => void;
  trigger?: React.ReactNode;
}

function ReasonCard({
  reason,
  selected,
  onSelect,
}: {
  reason: { title: string; code: number };
  selected: boolean;
  onSelect: (val: string) => void;
}) {
  return (
    <Card
      elevation={selected ? 6 : 1}
      sx={{
        borderRadius: 3,
        border: "1px solid",
        borderColor: selected ? "error.main" : "grey.300",
        bgcolor: selected ? "error.50" : "background.paper",
        transition: "all 0.3s ease",
        "&:hover": {
          elevation: 4,
          borderColor: "error.main",
          bgcolor: selected ? "error.50" : "grey.50",
        },
      }}
    >
      <CardActionArea onClick={() => onSelect(reason.code.toString())}>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          px={2}
          py={2}
        >
          <Typography
            variant="body2"
            sx={{
              sm: { variant: "h6" },
              fontWeight: selected ? 700 : 500,
              color: selected ? "error.main" : "text.primary",
            }}
          >
            {reason.title}
          </Typography>
          <Fade in={selected}>
            <CheckIcon sx={{ color: "error.main", fontSize: { xs: 24, sm: 28 } }} />
          </Fade>
        </Box>
      </CardActionArea>
    </Card>
  );
}

export default function BookingCancelDialog({
  open,
  onClose,
  onConfirm,
  trigger,
}: BookingCancelDialogProps) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

  const [selectedReason, setSelectedReason] = React.useState<string>("");
  const [comment, setComment] = React.useState<string>("");

  const isOthers = selectedReason.length > 0 && Number(selectedReason) === 0;

  const handleConfirm = () => {
    if (!selectedReason) return;

    const code = Number(selectedReason);
    const finalComment = isOthers && comment.trim() ? comment.trim() : undefined;

    onConfirm(code, finalComment);
    resetAndClose();
  };

  React.useEffect(() => {
    if (!open) return;

    // Push a fake history entry when dialog opens
    window.history.pushState({ dialog: true }, "");

    const handlePopState = () => {
      resetAndClose(); // close dialog instead of navigating
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [open]);

  const resetAndClose = () => {
  setSelectedReason("");
  setComment("");
  onClose();

    // Remove the pushed history state safely
    if (window.history.state?.dialog) {
      window.history.back();
    }
  };

  React.useEffect(() => {
    if (!open) {
      setSelectedReason("");
      setComment("");
    }
  }, [open]);

  return (
    <>
      {trigger}

      <Dialog
        open={open}
        onClose={(e, reason) => {
          if (reason === "backdropClick") return;
          resetAndClose();
        }}
        maxWidth={isMobile ? "xs" : "sm"}
        fullWidth
        fullScreen={isMobile}
        PaperProps={{
          sx: {
            borderRadius: isMobile ? 0 : 4,
            overflow: "hidden",
            boxShadow: isMobile ? "none" : "0 20px 60px rgba(0,0,0,0.15)",
            height: isMobile ? "100%" : "auto",
            m: isMobile ? 0 : 2,
          },
        }}
        TransitionProps={{
          timeout: isMobile ? 300 : 400,
        }}
      >
        {/* Header */}
        <DialogTitle
          sx={{
            bgcolor: "error.50",
            py: isMobile ? 2 : 3,
            px: isMobile ? 2 : 3,
            position: "relative",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Stack
            direction={isMobile ? "column" : "row"}
            alignItems={isMobile ? "flex-start" : "center"}
            spacing={isMobile ? 1.5 : 2}
          >
             
            <Box>
              <Typography
                variant={isMobile ? "h6" : "h5"}
                fontWeight={700}
                color="error.dark"
              >
                Cancel Booking
              </Typography>
            </Box>
          </Stack>

          <IconButton
            onClick={resetAndClose}
            sx={{
              position: "absolute",
              right: isMobile ? 12 : 16,
              top: isMobile ? 12 : 16,
              bgcolor: "white",
              width: isMobile ? 36 : 40,
              height: isMobile ? 36 : 40,
              "&:hover": { bgcolor: "grey.100" },
              boxShadow: 1,
            }}
          >
            <CloseIcon sx={{ fontSize: isMobile ? 20 : 24 }} />
          </IconButton>
        </DialogTitle>

        {/* Content */}
        <DialogContent sx={{ pt: isMobile ? 2 : 4, pb: isMobile ? 2 : 5, px: isMobile ? 2 : 4 }}>
          <Typography
            variant={isMobile ? "body2" : "body1"}
            color="text.secondary"
            sx={{
              mb: 2,
              mt: 1,
              textAlign: "start",
              fontSize: isMobile ? "0.95rem" : "1.05rem",
            }}
          >
            Please select a reason for cancelling your booking
          </Typography>

          <FormControl component="fieldset" fullWidth>
            <Stack spacing={isMobile ? 1.5 : 2}>
              {reasons.map((reason) => (
                <ReasonCard
                  key={reason.code}
                  reason={reason}
                  selected={selectedReason === reason.code.toString()}
                  onSelect={setSelectedReason}
                />
              ))}
            </Stack>
          </FormControl>

          {/* Optional Comment Section */}
          <Collapse in={isOthers}>
            <Box sx={{ mt: isMobile ? 2 : 3 }}>
              <Typography
                variant={isMobile ? "body1" : "h6"}
                fontWeight={600}
                gutterBottom
                sx={{ fontSize: isMobile ? "0.95rem" : undefined }}
              >
                Tell us more (optional)
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 1.5 }}
              >
                Your feedback helps us serve you better
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={isMobile ? 3 : 4}
                placeholder="Share any additional details..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                variant="outlined"
                size={isMobile ? "small" : "medium"}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                    bgcolor: "grey.50",
                    fontSize: isMobile ? "0.9rem" : "1rem",
                    "&:hover fieldset": { borderColor: "error.main" },
                    "&.Mui-focused fieldset": {
                      borderColor: "error.main",
                      borderWidth: 2,
                    },
                  },
                }}
              />
            </Box>
          </Collapse>
        </DialogContent>

        {/* Footer Actions */}
        <Box
          sx={{
            bgcolor: "grey.50",
            px: isMobile ? 2 : 4,
            py: isMobile ? 2 : 3,
            borderTop: 1,
            borderColor: "divider",
            mt: "auto",
          }}
        >
          <div className="flex flex-row justify-between gap-2">
            <Button
              onClick={resetAndClose}
              size={isMobile ? "medium" : "large"}
              variant="contained"
              color="error"
              fullWidth={isMobile}
              sx={{
                minWidth: isMobile ? "auto" : 250,
                borderRadius: isMobile ? 2 : 3,
                fontWeight: 700,
                fontSize: isMobile ? "0.85rem" : "1.0rem",
                textTransform: "none",
                boxShadow: isMobile ? 2 : 4,
                "&:hover": {
                  boxShadow: isMobile ? 4 : 8,
                },
                "&:disabled": {
                  bgcolor: "grey.300",
                  color: "grey.600",
                },
              }}
            >
              {"Close"}
            </Button>

            <Button
              onClick={handleConfirm}
              size={"large"}
              variant="contained"
              color="success"
              disabled={!selectedReason}
              startIcon={<CancelIcon />}
              fullWidth={isMobile}
              sx={{
                minWidth: isMobile ? "auto" : 250, 
                borderRadius: isMobile ? 2 : 3,
                fontWeight: 700,
                fontSize: isMobile ? "0.85rem" : "1.0rem",
                textTransform: "none",
                boxShadow: isMobile ? 2 : 4,
                "&:hover": {
                  boxShadow: isMobile ? 4 : 8,
                },
                "&:disabled": {
                  bgcolor: "grey.300",
                  color: "grey.600",
                },
              }}
            >
              {"Confirm"}
            </Button>
          </div>
        </Box>
      </Dialog>
    </>
  );
}