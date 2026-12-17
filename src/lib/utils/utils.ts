import { parseISO, format } from "date-fns";
import {
  BadgeDollarSign,
  BarChart,
  Clock,
  LucideIcon,
  MapPin,
  ShieldCheck,
  Star,
  User,
  Users,
} from "lucide-react";
import { ReadonlyURLSearchParams } from "next/navigation";
import { doubleMetaphone } from "double-metaphone";

export const DMMMYYYY = (dateString) => {
  if (dateString == null || dateString.length == 0) return "";
  const date = parseISO(dateString);
  return format(date, "d, MMM yyyy");
};

export const DDMMMYY = (dateString) => {
  if (dateString == null || dateString.length == 0) return "";
  const date = parseISO(dateString);
  return format(date, "dd MMM yy");
};

export const DDMM = (dateString) => {
  if (dateString == null || dateString.length == 0) return "";
  const date = parseISO(dateString);
  return format(date, "dd MMM");
};

export const HHMMA = (dateString) => {
  if (dateString == null || dateString.length == 0) return "";
  const date = parseISO(dateString);
  return format(date, "hh:mm a");
};

export function formatDateWithSuffix(date: Date) {
  const day = date.getDate();
  const month = date.toLocaleString("en-US", {
    month: "short",
  });

  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";

  return `${day}${suffix} ${month}`; //dd suffix MMM
}

export const formatDateWithOrdinal = (dateString) => {
  const date = new Date(dateString);
  const day = date.getDate();

  // Clean suffix logic
  const suffix = ["th", "st", "nd", "rd"][
    day % 10 > 3 || Math.floor((day % 100) / 10) === 1 ? 0 : day % 10
  ];

  const month = date.toLocaleDateString("en-US", { month: "long" });
  const year = date.getFullYear();

  return `${month} ${day}${suffix}, ${year}`; //February ddth, yyyy
};

export const BizAddress = (addrStreet, addrArea, addrCity, addrPinCode) => {
  const street: string =
    addrStreet != null && addrStreet.length > 0 ? addrStreet + ", " : "";
  const area: string =
    addrArea != null && addrArea.length > 0 ? addrArea + ", " : "";
  const city: string =
    addrCity != null && addrCity.length > 0 ? addrCity + " - " : "";
  const pinCode: string =
    addrPinCode != null && addrPinCode.length > 0 ? addrPinCode : "";

  const address: string = street + "" + area + "" + city + "" + pinCode;

  return address;
};

export const BranchAddress = (addrArea, addrCity) => {
  const area: string =
    addrArea != null && addrArea.length > 0 ? addrArea + ", " : "";

  const city: string =
    addrCity != null && addrCity.length > 0 ? addrCity + "." : "";
  const address: string = area + "" + city;

  return address;
};

export const createUrl = (
  pathname: string,
  params: URLSearchParams | ReadonlyURLSearchParams,
) => {
  const paramsString = params.toString();
  const queryString = `${paramsString.length ? "?" : ""}${paramsString}`;

  return `${pathname}${queryString}`;
};

export function storeUserAction(
  bizId: number,
  action: string,
  options?: {
    value?: number;
    id?: number | null;
  },
): void {
  if (typeof window === "undefined") return;

  // if (isAnalyticsBlocked({ bizId: bizId })) {
  //   console.log("🚀 stop analytics here");
  //   return;
  // }

  const value = options?.value ?? 1;
  const id = options?.id ?? null;
  const today = getTodayPeriodId(330);

  console.log(
    "storeUserAction :=>",
    JSON.stringify({ bizId, action, value, id }),
  );

  if (id != null) {
    const storedActionsWithIds: { action: string; ids: string[] }[] =
      JSON.parse(localStorage.getItem("userActionsAndIds") || "[]");

    const idStr = id.toString();

    let existingWithIds = storedActionsWithIds.find(
      (item) => item.action === action,
    );

    if (existingWithIds?.ids.includes(idStr)) {
      console.log("Action already stored for this id");
      return;
    }

    if (!existingWithIds) {
      existingWithIds = { action, ids: [] };
      storedActionsWithIds.push(existingWithIds);
    }

    existingWithIds.ids.push(idStr);

    localStorage.setItem(
      "userActionsAndIds",
      JSON.stringify(storedActionsWithIds),
    );
  }

  const stored = getAnalyticsStorage();

  // If date changed while user is active
  if (stored.lastActionDate !== today) {
    stored.data = [];
    stored.lastActionDate = today;
  }

  let existing = stored.data.find(
    (item) => item.bizId === bizId && item.key === action,
  );

  if (!existing) {
    existing = { bizId, key: action, value: 0 };
    stored.data.push(existing);
  }

  existing.value += value;

  localStorage.setItem("userActions", JSON.stringify(stored));
}

export function storeSearchId(searchId?: string, key?: string): void {
  console.log(`searchId :`, searchId);
  localStorage.setItem("searchId", searchId ?? "0");
  if (key !== undefined) {
    localStorage.setItem("searchIdKey", key);
  }
}

export function getSearchId(): string {
  return localStorage.getItem("searchId") ?? "0";
}

export function getSearchIdKey(): string {
  return localStorage.getItem("searchIdKey") ?? "";
}

export function clearSearchId(): void {
  localStorage.removeItem("searchId");
  localStorage.removeItem("searchIdKey");
}

export const getAppVersion = () => {
  return process.env.NEXT_PUBLIC_APP_VERSION || "unknown";
};

export const toIso8601String = (date) => {
  let toISOString = new Date(date).toISOString();
  if (toISOString.endsWith("Z")) {
    toISOString = toISOString.substring(0, toISOString.length - 1) + "+0000";
  } else {
    toISOString = toISOString + "+0000";
  }
  return toISOString;
};

export function convertToLocalTime(expiry: string): Date {
  return new Date(expiry);
}

export function convertToLocalTimeString(utcDateStr: string): string {
  const utcDate = new Date(utcDateStr);
  return utcDate.toLocaleString();
}

const iconMap: Record<string, LucideIcon> = {
  ShieldCheck,
  Clock,
  Star,
  BadgeDollarSign,
  Users,
  BarChart,
  MapPin,
};

export default iconMap;

export const isLocal = process.env.NEXT_PUBLIC_ENV === "local";
export const isQA = process.env.NEXT_PUBLIC_ENV === "qa";
export const isProduction = process.env.NEXT_PUBLIC_ENV === "production";

export const getBaseUrl = () => {
  if (isLocal) {
    return `http://localhost:${process.env.PORT || 3000}`;
  }
  return process.env.NEXT_PUBLIC_BIZ_WEBAPP_URL || "https://qtick.biz";
};

export const isDevelopment = isLocal || isQA;

export const isVideoUrl = (url: string) => {
  if (!url) return false;
  const videoExtensions = [".mp4", ".mov", ".webm", ".ogg"];
  const lowerCaseUrl = url.toLowerCase();
  return videoExtensions.some((ext) => lowerCaseUrl.endsWith(ext));
};

export const isValidateImageUrl = (url: string) => {
  return /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp|avif)$/i.test(url);
};

export const isValidEmail = (email: string) => {
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailPattern.test(email);
};

export const encodePhonetic = (text: string): string => {
  return doubleMetaphone(text.toLowerCase())[0];
};

export function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0),
  );

  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
    }
  }

  return dp[a.length][b.length];
}

export function searchScore(query: string, target: string): number {
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  const qPh = encodePhonetic(q);
  const tPh = encodePhonetic(t);
  const lev = levenshtein(q, t);

  let score = 0;

  if (qPh === tPh) score += 100;
  else if (tPh.startsWith(qPh)) score += 85;

  if (t === q) score += 80;
  else if (t.startsWith(q)) score += 70;
  else if (t.includes(q)) score += 50;

  if (lev <= 2) score += 60;
  else if (lev <= 3) score += 40;
  else if (lev <= 4) score += 20;

  return score;
}

export function validateScore(query: string, target: string): boolean {
  const q = query.toLowerCase();
  const t = target.toLowerCase();
  let score = 0;
  if (q === t) return true;

  const qPh = encodePhonetic(q);
  const tPh = encodePhonetic(t);
  if (qPh === tPh) return true;

  const lev = levenshtein(q, t);
  if (lev <= 1) return true;

  return false;
}

export const delay = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export function metaphone(str: string) {
  if (!str) return "";

  str = str.toUpperCase().replace(/[^A-Z]/g, "");

  if (str.length === 0) return "";

  // Drop duplicate adjacent letters
  str = str.replace(/([A-Z])\1+/g, "$1");

  // Initial transformations
  if (str.match(/^(KN|GN|PN|AE|WR)/)) {
    str = str.substring(1);
  }
  if (str.match(/^X/)) {
    str = "S" + str.substring(1);
  }
  if (str.match(/^WH/)) {
    str = "W" + str.substring(2);
  }

  var metaph = "";
  var i = 0;

  while (i < str.length) {
    var c = str.charAt(i);
    var next = i + 1 < str.length ? str.charAt(i + 1) : "";
    var next2 = i + 2 < str.length ? str.charAt(i + 2) : "";

    switch (c) {
      case "A":
      case "E":
      case "I":
      case "O":
      case "U":
        if (i === 0) metaph += c;
        i++;
        break;
      case "B":
        if (i === str.length - 1 && str.charAt(i - 1) === "M") {
          i++;
        } else {
          metaph += "B";
          i++;
        }
        break;
      case "C":
        if (next === "H") {
          metaph += "X";
          i += 2;
        } else if (next === "I" && next2 === "A") {
          metaph += "X";
          i++;
        } else if (next === "E" || next === "I" || next === "Y") {
          metaph += "S";
          i++;
        } else {
          metaph += "K";
          i++;
        }
        break;
      case "D":
        if (next === "G" && (next2 === "E" || next2 === "I" || next2 === "Y")) {
          metaph += "J";
          i += 2;
        } else {
          metaph += "T";
          i++;
        }
        break;
      case "G":
        if (next === "H" && i + 2 < str.length && !"AEIOU".includes(next2)) {
          i += 2;
        } else if (next === "N" && i === str.length - 2) {
          i += 2;
        } else if (next === "E" || next === "I" || next === "Y") {
          metaph += "J";
          i++;
        } else {
          metaph += "K";
          i++;
        }
        break;
      case "H":
        if (
          i === 0 ||
          ("AEIOU".includes(next) && "AEIOU".includes(str.charAt(i - 1)))
        ) {
          metaph += "H";
        }
        i++;
        break;
      case "K":
        if (i === 0 || str.charAt(i - 1) !== "C") {
          metaph += "K";
        }
        i++;
        break;
      case "P":
        if (next === "H") {
          metaph += "F";
          i += 2;
        } else {
          metaph += "P";
          i++;
        }
        break;
      case "Q":
        metaph += "K";
        i++;
        break;
      case "S":
        if (
          next === "H" ||
          (next === "I" && (next2 === "O" || next2 === "A"))
        ) {
          metaph += "X";
          i += 2;
        } else {
          metaph += "S";
          i++;
        }
        break;
      case "T":
        if (next === "I" && (next2 === "A" || next2 === "O")) {
          metaph += "X";
          i++;
        } else if (next === "H") {
          metaph += "0";
          i += 2;
        } else if (next !== "C" || next2 !== "H") {
          metaph += "T";
          i++;
        } else {
          i++;
        }
        break;
      case "V":
        metaph += "F";
        i++;
        break;
      case "W":
      case "Y":
        if ("AEIOU".includes(next)) {
          metaph += c;
        }
        i++;
        break;
      case "X":
        metaph += "KS";
        i++;
        break;
      case "Z":
        metaph += "S";
        i++;
        break;
      case "F":
      case "J":
      case "L":
      case "M":
      case "N":
      case "R":
        metaph += c;
        i++;
        break;
      default:
        i++;
    }
  }

  return metaph;
}

export function getCurrency(countryCode: string): string {
  const code = countryCode.trim().toUpperCase();
  switch (code) {
    case "IN":
    case "LK":
    case "LKA":
      return "₹";
    case "SG":
    case "US":
      return "$";
    case "GB":
      return "£";
    default:
      return "$";
  }
}

export function getRandomNumber() {
  return Math.floor(Math.random() * 25); // 0–24;
}

import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { getTodayPeriodId } from "./timeUtils";
import { getAnalyticsStorage } from "./helpers";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatCurrency = (value: number, currencyCode?: string) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currencyCode,
    currencyDisplay: "symbol",
    minimumFractionDigits: 2,
  }).format(value);

export function convertIntegerToBitValuedArray(value: number): number[] {
  const keys: number[] = [];

  for (let i = 0; i < 32; i++) {
    const bit = 1 << i;
    if ((value & bit) === bit) {
      keys.push(bit);
    }
    if (bit > value) break;
  }

  return keys;
}

export function titleToSlug(title: string): string {
  if (!title) return "";
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function slugToTitle(slug: string): string {
  if (!slug) return "";
  return decodeURIComponent(slug)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

export function normalizeCitySlug(cityRaw: string): string {
  return slugToTitle(cityRaw);
}

export function normalizeCategorySlug(categoryRaw: string): string {
  return slugToTitle(categoryRaw);
}
