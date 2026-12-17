// components/CannotBookDialog.tsx
import * as Dialog from "@radix-ui/react-dialog";

interface CannotBookDialogProps {
  open: boolean;
  onClose: () => void;
  reason?: string;
}

export function CannotBookDialog({ open, onClose, reason }: CannotBookDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={(v) => !v && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-40" />
        <Dialog.Content className="fixed z-50 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-lg p-6 w-[90vw] max-w-sm">
          <Dialog.Title className="text-lg font-semibold text-gray-900">
            Booking Unavailable
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-gray-600">
            {reason ?? "This service cannot be booked at the moment. Please contact business."}
          </Dialog.Description>
          <button
            onClick={onClose}
            className="mt-4 w-full rounded-lg bg-primary px-4 py-2 text-sm btn-border-remove text-white hover:bg-primary/90"
          >
            OK
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
