import { toast } from "react-hot-toast";
import AppColor from "../config/AppColors";
import { WorkDays } from "@/enums/WorkDays";
import { ColorScheme } from "@/types/BizInfo";
import { getTodayPeriodId } from "./timeUtils";

export interface GenericListProps<T> {
  seoSchemaId?: any;
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  initialRows?: number;
  maxCols?: number;
  showFilterInBottom?: boolean;
  showShowMoreButton?: boolean;
  onViewAll?: () => void;
  userActionCode?: string;
  showMoreItem?: React.ReactNode;
  colorScheme?: ColorScheme;
  bizId: number;
}

export interface FullScreenDialogProps<T> {
  title: string;
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
  isOpen: boolean;
  onClose: Function;
}

type SearchParamProps = {
  searchParams: Record<string, string> | null | undefined;
};

// export function reduceOpacity(hexcolor: string, targetOpacity: number): string {
//   hexcolor = hexcolor.replace(/^#/, '');

//   let r = 0, g = 0, b = 0;
//   if (hexcolor.length === 3) {
//     r = parseInt(hexcolor[0] + hexcolor[0], 16);
//     g = parseInt(hexcolor[1] + hexcolor[1], 16);
//     b = parseInt(hexcolor[2] + hexcolor[2], 16);
//   } else if (hexcolor.length === 6 || hexcolor.length === 8) {
//     r = parseInt(hexcolor.substring(0, 2), 16);
//     g = parseInt(hexcolor.substring(2, 4), 16);
//     b = parseInt(hexcolor.substring(4, 6), 16);
//   }

//   return `rgba(${r}, ${g}, ${b}, ${targetOpacity})`;
// }

export function reduceOpacity(
  hexcolor: string | undefined | null,
  targetOpacity: number,
): string {
  if (!hexcolor || typeof hexcolor !== "string") {
    return `rgba(0,0,0,${targetOpacity})`; // safe fallback
  }

  let hex = hexcolor.replace(/^#/, "");

  // Handle ARGB (#AARRGGBB)
  if (hex.length === 8) {
    hex = hex.substring(2);
  }

  // Handle shorthand (#RGB)
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }

  if (hex.length !== 6) {
    return `rgba(0,0,0,${targetOpacity})`; // invalid hex fallback
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgba(${r}, ${g}, ${b}, ${targetOpacity})`;
}

export function hexToRgb(hex: string) {
  const bigint = parseInt(hex.replace("#", ""), 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `${r} ${g} ${b}`
}

export function getLuminanceColor(color?: string): string {
  if (!color || !color.startsWith("#")) {
    return AppColor.white;
  }

  const hex = color.replace("#", "").slice(-6);

  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.5 ? AppColor.blackLight : AppColor.white;
}

export function handleApiError(error: Error): void {
  try {
    let errorData;
    try {
      errorData = JSON.parse(error.message);
    } catch (parseError) {
      // Treat error.message as a plain error message
      // console.log("Error message:", error.message);
      toast.error(error.message);
      return;
    }

    if (
      typeof errorData === "object" &&
      errorData !== null &&
      "fieldErrors" in errorData
    ) {
      const fieldErrors = errorData.fieldErrors as Record<string, string[]>;
      Object.keys(fieldErrors).forEach((fieldName) => {
        const validationMessages = fieldErrors[fieldName];
        if (validationMessages.length > 0) {
          const firstValidationMessage = validationMessages[0];
          toast.error(firstValidationMessage);
          // console.log(
          //   `Validation error for ${fieldName}:`,
          //   firstValidationMessage
          // );
        }
      });
    }
  } catch (error: any) {
    // console.log("Original error message:", error);
    toast.error(error);
  }
}

export const isNotEmpty = (str: string): boolean => {
  return !!str;
};

export const getCurrentDateTime = () => {
  const currentDate = new Date();
  return currentDate.toLocaleString(); // Returns the date and time as a string in local format
};

export const formatDateToYYMMDD = () => {
  const currentDate = new Date();
  console.log(`currentDate === ${currentDate}`);

  // Extract year, month, and day
  let year = currentDate.getFullYear().toString().slice(-2);
  let month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
  let day = currentDate.getDate().toString().padStart(2, "0");
  console.log(`YYMMDD === ${year}${month}${day} === YYMMDD`);
  return `${year}${month}${day}`;
};

export const convertToKeyValueArray = (codes) => {
  return codes.map((code) => {
    const storedActionsWithIds: { action: string; ids: string[] }[] =
      JSON.parse(localStorage.getItem("userActionsAndIds") || "[]");

    const actionCode = storedActionsWithIds.find(
      (actionObj) => actionObj.action === code,
    );
    return {
      key: code.toUpperCase(),
      value: actionCode?.ids.length ?? 1,
    };
  });
};

export function getTimezoneOffset(countryCode: string): number {
  switch (countryCode) {
    case "IN":
      return 330; // +5:30
    case "SG":
      return 480; // +8:00
    default:
      return 0; // UTC
  }
}

export function getDialCodeFromCountry(countryCode: string): string {
  switch (countryCode) {
    case "IN":
      return "91";
    case "SG":
      return "65";
    default:
      return "";
  }
}

export function getPeriodId(countryCode: string) {
  const date = new Date();

  const timezoneOffsetMins = getTimezoneOffset(countryCode);

  // Convert UTC time to country time
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const localTime = new Date(utc + timezoneOffsetMins * 60000);

  const year = localTime.getFullYear().toString().slice(-2);
  const month = (localTime.getMonth() + 1).toString().padStart(2, "0");
  const day = localTime.getDate().toString().padStart(2, "0");

  return Number(`${year}${month}${day}`);
}

export function toTitleCase(str) {
  return str.replace(
    /\w\S*/g,
    (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
  );
}

const activeToastIds = new Map<number, string>();

export function srvcSuccessToast({
  message,
  itemId,
}: {
  message: string;
  itemId?: number;
}) {
  if (itemId !== undefined && activeToastIds.has(itemId)) {
    toast.dismiss(activeToastIds.get(itemId)!);
    activeToastIds.delete(itemId);
  }

  const toastId = successToast(message, itemId?.toString());

  if (itemId !== undefined) {
    activeToastIds.set(itemId, toastId as string);
  }
}

export function srvcErrorToast({
  message,
  itemId,
}: {
  message: string;
  itemId?: number;
}) {
  if (itemId !== undefined && activeToastIds.has(itemId)) {
    toast.dismiss(activeToastIds.get(itemId)!);
    activeToastIds.delete(itemId);
  }

  const toastId = toast.error(message, {
    id: itemId?.toString(),
    duration: 2500,
    className: "toastError",
    style: {
      backgroundColor: AppColor.light_red,
      boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
    },
  });

  if (itemId !== undefined) {
    activeToastIds.set(itemId, toastId as string);
  }
}

export function successToast(message: string, id?: string) {
  return toast.success(message, {
    id: id,
    duration: 2500,
    className: "toastSuccess",
    style: {
      backgroundColor: AppColor.light_green,
      boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
      fontSize: "16px",
      fontWeight: "500",
    },
  });
}

export function errorToast(message: string, id?: string) {
  return toast.error(message, {
    id: id,
    duration: 2500,
    className: "toastError",
    style: {
      backgroundColor: AppColor.light_red,
      boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
      fontSize: "16px",
      fontWeight: "500",
    },
  });
}

export function getBitKeys(num: number): number[] {
  const bits: number[] = [];
  let value = 1;

  while (value <= num) {
    if ((num & value) !== 0) {
      bits.push(value);
    }
    value <<= 1;
  }

  return bits;
}

export function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function getWorkDayFromDate(date: Date): number {
  const dayOfWeek = date.getDay();

  const workDay = WorkDays.find((wd) => wd.dayOfWeek === dayOfWeek);

  return workDay ? workDay.value : 0;
}

export function addMinutesToISOString(
  dateStr: string,
  minutes: number,
): string {
  const date = new Date(dateStr);

  date.setMinutes(date.getMinutes() + minutes);

  const iso = date.toISOString().replace("Z", "");

  return iso + "+0000";
}

export function minusMinutesFromISOString(
  dateStr: string,
  minutes: number,
): string {
  const date = new Date(dateStr);
  date.setUTCMinutes(date.getUTCMinutes() - minutes);

  return date.toISOString().replace("Z", "") + "+0000";
}

export function getRegionalDayStartInUTC(
  regionalDate: Date,
  timezoneOffsetMins: number,
): Date {
  const d = new Date(regionalDate.getTime());

  d.setUTCHours(0, 0, 0, 0);

  return new Date(d.getTime() - timezoneOffsetMins * 60_000);
}

export function addNoOfDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function getMinutesSinceMidnight(
  dateStr: string,
  timezoneOffsetMins: number,
) {
  const date = new Date(dateStr);
  const regionalDate = new Date(
    date.getTime() + timezoneOffsetMins * 60 * 1000,
  );

  return regionalDate.getUTCHours() * 60 + regionalDate.getUTCMinutes();
}

export const devLog = (...args: any[]) => {
  if (process.env.NODE_ENV === "development") {
    const t = new Date().toISOString();
    console.debug(
      `%c[ServerAuth] ${t}`,
      "color: #ff6b6b; font-weight: bold;",
      ...args,
    );
  }
};

// export function formatDistanceShort(distance: number): string {
//   return distance < 1
//     ? `${(distance * 1000).toFixed(0)} m`
//     : `${distance.toFixed(1)} Km`;
// }

export const normalizeString = (text: string) =>
  text.toLowerCase().replace(/\s+/g, " ").trim();

export function getCountryCodeFromPhone(phone?: string): string {
  if (!phone) return "";

  const normalized = phone.replace(/\D/g, ""); // remove +, spaces, etc.

  if (normalized.startsWith("91")) return "IN";
  if (normalized.startsWith("65")) return "SG";

  return "";
}

export function extractBodyHTML(html: string): string {
  if (!html) return "";

  const match = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return match ? match[1] : html;
}

export function argbToRgba(hex?: string): string | undefined {
  if (!hex) return hex;

  const clean = hex.replace("#", "");

  // must be 8 chars → AARRGGBB
  if (clean.length !== 8) return hex;

  const a = parseInt(clean.substring(0, 2), 16) / 255;
  const r = parseInt(clean.substring(2, 4), 16);
  const g = parseInt(clean.substring(4, 6), 16);
  const b = parseInt(clean.substring(6, 8), 16);

  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

export const calculateAverage = (
  obj: Record<string, number>,
  fixedValue: number,
) => {
  const values = Object.values(obj);
  return values.length
    ? Number(
      (values.reduce((a, b) => a + b, 0) / values.length).toFixed(fixedValue),
    )
    : 0;
};

type StoredAction = {
  bizId: number;
  key: string;
  value: number;
};

type AnalyticsStorage = {
  data: StoredAction[];
  lastActionDate: number; // e.g. 250303
};

export function getAnalyticsStorage(): AnalyticsStorage {
  const today = getTodayPeriodId(330);

  const raw = localStorage.getItem("userActions");

  if (!raw) {
    return {
      data: [],
      lastActionDate: today,
    };
  }

  try {
    const parsed = JSON.parse(raw);

    if (Array.isArray(parsed)) {
      const migrated: AnalyticsStorage = {
        data: parsed,
        lastActionDate: today,
      };

      localStorage.setItem("userActions", JSON.stringify(migrated));
      return migrated;
    }

    if (!parsed.data || !Array.isArray(parsed.data)) {
      return {
        data: [],
        lastActionDate: today,
      };
    }

    if (parsed.lastActionDate !== today) {
      parsed.data = [];
      parsed.lastActionDate = today;
      localStorage.setItem("userActions", JSON.stringify(parsed));
    }

    return parsed;
  } catch {
    return {
      data: [],
      lastActionDate: today,
    };
  }
}
