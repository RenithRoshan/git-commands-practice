import AppColor from "@/lib/config/AppColors";
import { Trash } from "lucide-react";

export default function DeleteButton({ onDelete, color }: { onDelete: () => void, color?: string }) {
  return (
    <div
      onClick={() => onDelete()}
      style={{"--text-color": color ?? AppColor.grey_dark} as React.CSSProperties}
      className="text-[var(--text-color)] hover:text-red-600 rounded-full  cursor-pointer"
    >
      <Trash size={18} />
    </div>
  );
}
