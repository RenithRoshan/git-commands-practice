import { X } from "lucide-react";

export default function FloatingCloseButton({ onClick, absoluteClass }: { onClick: () => void,absoluteClass?:string }) {
  return (
    <button
      onClick={onClick}
      className={`btn-border-remove bg-black/50 absolute rounded-full p-4 backdrop-blur-lg transition hover:bg-black/70 cursor-pointer ${absoluteClass}`}
    >
      <X className="w-6 h-6 text-white/90" strokeWidth={3} />
    </button>
  );
}
