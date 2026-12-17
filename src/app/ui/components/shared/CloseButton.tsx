import { X } from "lucide-react";

export default function CloseButton({
  onClose,
  absolute = true,
}: {
  onClose: () => void;
  absolute?: boolean;
}) {
  return (
    <button
      onClick={() => onClose()}
      className={`${absolute && "absolute top-4 right-4"}  text-gray-400 hover:text-gray-600 transition-colors rounded-full`}
    >
      <X size={24} />
    </button>
  );
}
