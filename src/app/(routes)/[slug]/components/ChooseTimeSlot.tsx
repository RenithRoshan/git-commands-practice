"use client";
import AvailableSlots from "./AvailableSlots";
import { ApptSlot, BookingConfirmation } from "@/types/ApptSlotsDto";
import { CircularLoader } from "@/app/ui/components/icons/Icons";
import { useCart } from "@/context/cart_context";
import { ColorScheme } from "@/types/BizInfo";

interface ChooseTimeSlotProps {
  date?: Date;
  slots?: ApptSlot[];
  countryCode: string;
  isLoading: boolean;
  errorText?: string;
  onSelect?: (slot: string) => void;
  reschedSvcDate?: string;
  campId?: number;
  colorScheme?: ColorScheme;
}

export default function ChooseTimeSlot({
  date,
  slots,
  countryCode,
  isLoading,
  errorText,
  onSelect,
  reschedSvcDate,
  campId,
  colorScheme,
}: ChooseTimeSlotProps) {
  const { items } = useCart();

  console.log(reschedSvcDate);

  const selectedSlotKey = reschedSvcDate
    ? new Date(reschedSvcDate).getTime()
    : null;

  const onSelectedTime = (time) => {
    onSelect?.(time);
  };
  const isCampaignBooking = campId !== undefined && campId !== null;

  const hasItems = items.length > 0 || isCampaignBooking;

  if (!hasItems) {
    return (
      <section aria-labelledby="date-heading" className="booking-card h-full">
        <div>
          <div className="flex items-start gap-4 mb-4">
            <div>
              <h2
                id="slot-heading"
                className="text-xl font-semibold text-slate-800"
              >
                Choose Time Slot
              </h2>
              <div className="text-sm text-slate-500 mt-1">Available Slots</div>
            </div>
          </div>
          <div className="text-muted-foreground text-sm italic">
            Add services to your cart to select a slot.
          </div>{" "}
        </div>
      </section>
    );
  }

  return (
    <div
      aria-labelledby="date-heading"
      className="min-h-0 h-full flex flex-col"
    >
      <div className="booking-card h-full">
        <div className="flex-shrink-0 mb-4">
          <p id="slot-heading" className="text-xl font-semibold text-slate-800">
            Choose Time Slot
          </p>
          {/* <div className="text-sm text-slate-500 mt-1">Available Slots</div> */}
        </div>

        <div
          className="flex-1 min-h-0 rounded-lg bg-blue-50/60 border border-blue-50 flex items-center justify-center overflow-hidden p-2"
          style={{ backgroundColor: colorScheme?.primaryBgLight }}
        >
          {errorText ? (
            <div className="text-center text-slate-600">
              <div className="text-sm">{errorText}</div>
            </div>
          ) : isLoading ? (
            // <div className="text-center text-slate-600">
            //   <div className="flex items-center gap-2">
            //     <CircularLoader className="text-blue-600 h-5 w-5 " />
            //     <span>Loading available slots...</span>
            //   </div>
            // </div>

            <div className="h-full w-full overflow-hidden p-1 md:p-4 space-y-3">
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="w-full py-4 px-3 rounded-md bg-gray-100 border border-border overflow-hidden animate-pulse"
                >
                  <div className="h-6 bg-gray-200 rounded-md w-[100%]" />
                </div>
              ))}
            </div>
          ) : date ? (
            <div className="h-full w-full">
              <AvailableSlots
                slots={slots}
                onSelect={onSelectedTime}
                countryCode={countryCode}
                selectedSlotKey={selectedSlotKey}
                colorScheme={colorScheme}
              />
            </div>
          ) : (
            <div className="text-center text-slate-600">
              <div className="font-medium mb-1">Select a date first</div>
              <div className="text-sm">
                Choose a date to see available time slots.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
