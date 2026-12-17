"use client";
import { useEffect, useRef, useState } from "react";
import "pikaday/css/pikaday.css";
import { AvailableDay } from "@/types/AvailableDays";
import { BookingService } from "@/lib/services/BookingService";
import { WorkStatus } from "@/enums/WorkStatus";
import { useCart } from "@/context/cart_context";
import { formatDateWithSuffix } from "@/lib/utils/utils";
import { getDateInTimeZone } from "@/lib/utils/timeUtils";
import { ColorScheme } from "@/types/BizInfo";

interface DatePickerProps {
  onDateChange: any;
  bizId: any;
  onSelectDate: any;
  reschedSvcDate: any;
  campId: any;
  countryCode: any;
  colorScheme?: ColorScheme;
}

export default function DatePicker({
  onDateChange,
  bizId,
  onSelectDate,
  reschedSvcDate,
  campId,
  countryCode,
  colorScheme,
}: DatePickerProps) {
  const { items } = useCart();

  const [PikadayLib, setPikadayLib] = useState<any>(null);
  const [availableDates, setAvailableDates] = useState<Set<string>>(new Set());
  const [dateMapping, setDateMapping] = useState<Map<string, string>>(
    new Map(),
  );
  const [defaultPickerDate, setDefaultPickerDate] = useState<Date | null>(null);

  const pickerRef = useRef<any>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isCampaignBooking = campId !== undefined && campId !== null;

  const hasItems = items.length > 0 || isCampaignBooking;

  useEffect(() => {
    if (typeof window === "undefined") return;

    import("pikaday").then((mod) => {
      setPikadayLib(() => mod.default || mod);
    });
  }, []);

  useEffect(() => {
    if (!bizId) return;

    async function loadDays() {
      const res: AvailableDay[] = await BookingService.getAvailableDays(bizId);

      const mapping = new Map<string, string>();

      const onDates = res
        .filter((d) => d.workStatus === WorkStatus.ON)
        .map((d) => {
          const backendDateStr = d.date;
          const date = getDateInTimeZone(new Date(backendDateStr), countryCode);

          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, "0");
          const day = String(date.getDate()).padStart(2, "0");
          const localDateKey = `${year}-${month}-${day}`;

          mapping.set(localDateKey, backendDateStr);

          return localDateKey;
        });

      setAvailableDates(new Set(onDates));
      setDateMapping(mapping);

      if (reschedSvcDate) {
        const reschedDate = getDateInTimeZone(
          new Date(reschedSvcDate),
          countryCode,
        );

        const year = reschedDate.getFullYear();
        const month = String(reschedDate.getMonth() + 1).padStart(2, "0");
        const day = String(reschedDate.getDate()).padStart(2, "0");
        const key = `${year}-${month}-${day}`;

        if (mapping.has(key)) {
          setDefaultPickerDate(reschedDate);
          selectedDateText(reschedDate);
          onDateChange?.(reschedDate, mapping.get(key));
          return;
        }
      }

      if (onDates.length > 0 && hasItems) {
        const firstDateStr = onDates[0];
        const [y, m, d] = firstDateStr.split("-").map(Number);
        const firstDate = new Date(y, m - 1, d);
        const firstBackendDate = mapping.get(firstDateStr);

        setDefaultPickerDate(firstDate);

        selectedDateText(firstDate);
        onDateChange?.(firstDate, firstBackendDate);
      }
    }

    loadDays();
  }, [bizId, hasItems]);

  useEffect(() => {
    if (
      !PikadayLib ||
      pickerRef.current ||
      !inputRef.current ||
      !containerRef.current
    )
      return;
    if (availableDates.size === 0 || !hasItems) {
      pickerRef.current?.destroy();
      pickerRef.current = null;
      return;
    }

    // const normalizeToLocalDate = (d: Date) =>
    //   new Date(d.getFullYear(), d.getMonth(), d.getDate());

    // const isFutureDate = (d: Date) => d.getTime() >= Date.now();

    // const defaultPickerDate =
    //   reschedSvcDate && isFutureDate(new Date(reschedSvcDate))
    //     ? normalizeToLocalDate(new Date(reschedSvcDate))
    //     : normalizeToLocalDate(new Date());

    const picker = new PikadayLib({
      field: inputRef.current!,
      container: containerRef.current!,
      bound: false,
      firstDay: 0,
      format: "ddd MMM DD YYYY",
      defaultDate: defaultPickerDate,
      setDefaultDate: true,
      keyboardInput: false,

      disableDayFn: (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const iso = `${year}-${month}-${day}`;
        return !availableDates.has(iso);
      },

      onSelect: (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const localDateKey = `${year}-${month}-${day}`;

        const backendDateStr = dateMapping.get(localDateKey);

        selectedDateText(date);
        onDateChange?.(date, backendDateStr);
      },
    });

    pickerRef.current = picker;

    return () => {
      picker.destroy?.();
      pickerRef.current = null;
    };
  }, [PikadayLib, availableDates, dateMapping, hasItems]);

  const selectedDateText = (date) => {
    const formattedDate = formatDateWithSuffix(date);
    onSelectDate(formattedDate);
  };

  if (!hasItems) {
    return (
      <section aria-labelledby="date-heading" className="booking-card">
        <div className="flex flex-col items-start gap-1">
          <p id="date-heading" className="text-xl font-semibold text-slate-800">
            Pick a Date
          </p>
          <div className="text-sm text-slate-500">
            Select Services to Avail Date
          </div>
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
        {/* Fixed header */}
        <div className="flex items-start gap-4 mb-4 flex-shrink-0">
          {/* <div> */}
          <p id="date-heading" className="text-xl font-semibold text-slate-800">
            Pick a Date
          </p>
          {/* <div className="text-sm text-slate-500 mt-1">Available Dates</div>
          </div> */}
        </div>

        {/* Calendar wrapper — fills space, scales content to fit */}
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
          <style jsx global>{`
            .pika-single {
              z-index: 0;
              border: none;
              background: transparent;
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
            }

            .pika-lendar {
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            .pika-table {
              width: 100%;
              border-collapse: separate;
              border-spacing: 4px;
              margin: 0;
            }

            .pika-table th,
            .pika-table td {
              padding: 2px 1px !important;
            }

            .pika-button {
              font-size: 15px;
              padding: 10px 0;
              text-align: center !important;
              width: 100%;
              display: flex;
              justify-content: center;
              align-items: center;
              // border-radius: 4px;
              transition: all 0.15s ease;
            }

            .pika-title {
              padding: 0 !important;
            }

            .pika-label {
              font-size: 17px;
              padding: 6px 0;
              font-weight: 600;
            }

            /* Normal cells only */
            .pika-table td:not(.is-disabled):not(.is-selected) .pika-button {
              background-color: ${colorScheme?.primaryBg} !important;
              color: ${colorScheme?.onPrimaryBg ?? "#1e3a8a"} !important;
            }

            /* Hover normal cells only */
            .pika-table
              td:not(.is-disabled):not(.is-selected)
              .pika-button:hover {
              background-color: ${colorScheme?.primary ?? "#3b82f6"} !important;
              color: ${colorScheme?.onPrimary ?? "#ffffff"} !important;
              font-weight: 600;
            }

            /* Selected cell */
            .pika-table td.is-selected .pika-button,
            .pika-table td.is-selected .pika-button:hover {
              background-color: ${colorScheme?.primary ?? "#2563eb"} !important;
              color: ${colorScheme?.onPrimary ?? "#ffffff"} !important;
              font-weight: 600 !important;
              box-shadow: 0 2px 4px rgba(30, 65, 116, 0.3);
            }

            /* Today */
            .pika-table td.is-today:not(.is-selected) .pika-button {
              color: ${colorScheme?.primary ?? "#2563eb"} !important;
              font-weight: 600;
            }

            /* Disabled */
            .pika-table td.is-disabled .pika-button {
              color: text-dark-subtle !important;
              cursor: not-allowed;
              opacity: 0.4;
            }

            .pika-table td.is-disabled .pika-button:hover {
              background: transparent !important;
            }

            .pika-prev,
            .pika-next {
              padding: 0 !important;
              margin: 0 !important;
            }

            /* Medium screens */
            @media (min-height: 800px) {
              .pika-button {
                padding: 14px 0;
                font-size: 16px;
              }

              .pika-table {
                border-spacing: 5px;
              }

              .pika-label {
                font-size: 18px;
                padding: 8px 0;
              }
            }

            /* Large screens */
            @media (min-height: 900px) {
              .pika-button {
                padding: 18px 0;
                font-size: 17px;
              }

              .pika-table {
                border-spacing: 6px;
              }

              .pika-table th,
              .pika-table td {
                padding: 3px 2px !important;
              }

              .pika-label {
                font-size: 20px;
                padding: 10px 0;
              }
            }
          `}</style>

          <input
            ref={inputRef}
            type="text"
            readOnly
            defaultValue={new Date().toDateString()}
            className="hidden"
            placeholder="Select a date"
          />

          <div ref={containerRef} className={hasItems ? "" : "hidden"} />
        </div>
      </div>
    </div>
  );

  return (
    <div aria-labelledby="date-heading">
      <div className="booking-card">
        <div className="flex items-start gap-4 mb-4">
          <div>
            <p
              id="date-heading"
              className="text-xl font-semibold text-slate-800"
            >
              Pick a Date
            </p>
            <div className="text-sm text-slate-500 mt-1">Available Dates</div>
          </div>
        </div>

        <div>
          <style jsx global>{`
            .pika-single {
              z-index: 0;
              border: none;
              background: transparent;

              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
            }

            .pika-lendar {
              width: 100% !important;
              margin: 0 !important;
              padding: 0 !important;
            }

            .pika-table {
              width: 100%;
              border-collapse: separate;
              border-spacing: 4px;
              margin: 0;
            }

            .pika-table th,
            .pika-table td {
              padding: 2px 1px !important;
            }

            .pika-button {
              font-size: 16px;
              padding: 12px 0;
              text-align: center !important;
              width: 100%;
              display: flex;
              justify-content: center;
              align-items: center;
              @apply rounded-lg transition-colors duration-150;
            }

            .pika-title {
              padding: 6px 0 !important;
            }

            .pika-label {
              font-size: 18px;
              padding: 6px 0;
              font-weight: 600;
            }

            .pika-lendar {
              width: 95%;
            }
            .pika-table {
              width: 100%;
              border-collapse: separate;
              border-spacing: 4px;
            }
            .pika-table td {
              padding: 2px 0;
            }
            .pika-table
              td
              .pika-button:hover:not(.is-disabled):not(.is-selected) {
              background-color: #3b82f6 !important; /* or your primary color */
              color: white !important;
              font-weight: 600;
            }
            .is-today .pika-button {
              @apply border-2 border-primary text-white;
              font-weight: 600;
            }
            .is-selected .pika-button {
              @apply bg-primary text-white;
              font-weight: 600 !important;
              box-shadow: 0 2px 4px rgba(30, 65, 116, 0.3);
            }
            .is-selected .pika-button:hover {
              @apply bg-primary-dark;
            }
            .is-disabled .pika-button {
              @apply text-dark-subtle cursor-not-allowed;
            }
            .is-disabled .pika-button:hover {
              background: transparent !important;
            }
            .pika-prev,
            .pika-next {
              padding: 0 !important;
              margin: 0 !important;
            }
          `}</style>

          <input
            ref={inputRef}
            type="text"
            readOnly
            defaultValue={new Date().toDateString()}
            className="hidden"
            // className="w-full border border-border rounded-lg px-4 py-3 text-dark-text bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-light cursor-pointer mb-4"
            placeholder="Select a date"
          />

          <div ref={containerRef} className={hasItems ? "" : "hidden"}></div>
        </div>
      </div>
    </div>
  );
}
