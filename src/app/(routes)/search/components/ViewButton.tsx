import Link from "next/link";

interface ViewButtonProps {
  type: "list" | "grid";
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

export function ViewButton({ type, active, onClick, children }: ViewButtonProps) {
  return (
    <li>
      <Link
        href="#"
        onClick={onClick}
        className={`flex items-center gap-2 px-3 py-2.5 md:py-1.5 rounded-md transition btn-shimmer ${
          active
            ? "bg-blue-500 text-white hover:text-white"
            : "bg-blue-100 text-gray-700 hover:bg-blue-200"
        }`}
      >
        {children}
      </Link>
    </li>
  );
}