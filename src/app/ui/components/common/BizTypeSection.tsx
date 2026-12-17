import { getBizTypeIcon } from "@/enums";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import React from "react";

interface Props {
  id: string;
  name: string;
  size?: number;
  color?: string;
  classname?: string;
  listCount?: string;
}

export function BizTypeSection({
  id,
  name,
  size = 20,
  color,
  classname,
  listCount,
}: Props) {
  const IconComponent: LucideIcon = getBizTypeIcon(id);
  return (
   <div className="flex items-center gap-2 min-w-0">

  {/* icon */}
  <span className="w-6 h-6 rounded-full flex items-center justify-center bg-gray-100 shrink-0">

    <IconComponent
      width={14}
      height={14}
      className="text-gray-700"
    />

  </span>

  {/* text */}
  <span className="text-sm font-medium text-gray-800 truncate">
    {name}
  </span>

</div>
  );
}
