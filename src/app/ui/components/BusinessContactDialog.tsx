import { Dialog, DialogContent } from "@mui/material";
import AddBusinessForm from "@/app/(routes)/addBiz/AddBusinessForm";

export default function BusinessContactDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  return (
    <Dialog
      open={true}
      onClose={(e, reason) => {
        if (reason === "backdropClick") return;
        onClose();
      }}
      maxWidth="sm"
      fullWidth
      BackdropProps={{
        sx: {
          backdropFilter: "blur(8px)",
          backgroundColor: "rgba(0,0,0,0.4)",
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: "16px",
          overflow: "hidden",
        },
      }}
    >
      <DialogContent sx={{ p: 0 }}>
        <AddBusinessForm isFullPage={false} onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
