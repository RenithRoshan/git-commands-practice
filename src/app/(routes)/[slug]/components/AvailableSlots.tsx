"use client";

import AppColor from "@/lib/config/AppColors";
import { displaySlot, formatTimeFromSpringBoot } from "@/lib/utils/timeUtils";
import { ApptSlot, ApptSlotListResponse } from "@/types/ApptSlotsDto";
import { ColorScheme } from "@/types/BizInfo";
import { useEffect, useMemo, useRef, useState } from "react";

export default function AvailableSlots({
  countryCode,
  slots,
  onSelect,
  selectedSlotKey,
  colorScheme,
}: {
  countryCode: string;
  slots?: ApptSlot[];
  onSelect?: (slot: string) => void;
  selectedSlotKey?: number | null;
  colorScheme?: ColorScheme;
}) {
  console.log("AvailableSlots props:", { countryCode, slots, selectedSlotKey });
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const slotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (!selectedSlot) return;

    const el = slotRefs.current[selectedSlot];
    el?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [selectedSlot]);

  useEffect(() => {
    if (!selectedSlotKey || !slots?.length) return;

    const matched = slots.find(
      (s) => new Date(s.startTime!).getTime() === selectedSlotKey,
    );

    if (matched?.startTime) {
      setSelectedSlot(matched.startTime);
      onSelect?.(matched.startTime);
    }
  }, [slots, selectedSlotKey]);

  const sortedSlots = useMemo(() => {
    return [...(slots ?? [])]
      .filter((slot) => slot.startTime && slot.endTime)
      .sort((a, b) => a.startTime!.localeCompare(b.startTime!));
  }, [slots]);

  const handleSelect = (startTime: string) => {
    setSelectedSlot(startTime);
    onSelect?.(startTime);
  };

  console.log("AvailableSlots rendered with slots:", slots);
  console.log("Sorted slots:", sortedSlots);

  if (sortedSlots.length === 0) {
    return (
      <div className="text-center text-slate-500 py-8">
        No slots available for this date
      </div>
    );
  }

  //   const demoSlots = [{
  //       "startTime": "2025-01-20T15:30:00.000+0530",
  //   "endTime": "2025-01-20T18:30:00.000+0530",
  //   "amount": 0,
  // }]

  return (
    <div className="h-full w-full overflow-y-auto p-1 md:p-4 space-y-2 custom-scrollbar">
      {sortedSlots.map((slot) => {
        console.log("colorScheme", JSON.stringify(colorScheme)); //colorScheme undefined
        return (
          <button
            ref={(el) => {
              if (slot.startTime) {
                slotRefs.current[slot.startTime] = el;
              }
            }}
            key={slot.startTime}
            onClick={() => handleSelect(slot.startTime!)}
            className={`btn-border-remove
    w-full py-3 rounded-lg border text-center font-medium transition-all btn-shimmer
    ${
      selectedSlot === slot.startTime
        ? "border-primary bg-[var(--bg-color)] text-[var(--text-color)] shadow-sm"
        : "bg-white hover:bg-[var(--hover-bg-color)] hover:text-[var(--hover-text-color)] border-border"
    }
  `}
            style={
              {
                "--bg-color": colorScheme?.primary || AppColor.primary,
                "--text-color": colorScheme?.onPrimary || AppColor.white,
                "--hover-bg-color": colorScheme?.primaryBg || AppColor.primaryBgsubtle,
                "--hover-text-color": colorScheme?.onPrimaryBg || AppColor.black,
              } as React.CSSProperties
            }
          >
            {displaySlot({
              start: slot.startTime!,
              end: slot.endTime!,
              countryCode,
            })}
          </button>
        );
      })}
    </div>
  );
}
