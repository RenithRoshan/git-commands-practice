export function toSpringBootDateTime(date: Date): string {
  const pad = (n: number, width = 2) => n.toString().padStart(width, "0");

  const yyyy = date.getFullYear();
  const MM = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mm = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  const ms = pad(date.getMilliseconds(), 3);

  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const absOffset = Math.abs(offset);
  const offsetHours = pad(Math.floor(absOffset / 60));
  const offsetMinutes = pad(absOffset % 60);

  return `${yyyy}-${MM}-${dd}T${hh}:${mm}:${ss}.${ms}${sign}${offsetHours}${offsetMinutes}`;
}

export function formatTimeFromSpringBoot({
  countryCode,
  dateTimeStr,
  use24Hour = false,
}: {
  countryCode: string;
  dateTimeStr: string | undefined;
  use24Hour?: boolean;
}): string {
  if (!dateTimeStr) return "";
  const normalized = dateTimeStr.replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const date = new Date(normalized);
  const isIndia = countryCode === "IN";

  return date.toLocaleTimeString(isIndia ? "en-IN" : "en-SG", {
    timeZone: isIndia ? "Asia/Kolkata" : "Asia/Singapore",
    hour: "2-digit",
    minute: "2-digit",
    hour12: !use24Hour,
  });
}

export const displaySlot = ({
  start,
  end,
  countryCode,
  use24Hour = false,
}: {
  start: string;
  end: string;
  countryCode: string;
  use24Hour?: boolean;
}): string => {
  const startTime = formatTimeFromSpringBoot({
    countryCode,
    dateTimeStr: start,
    use24Hour,
  });

  const endTime = formatTimeFromSpringBoot({
    countryCode,
    dateTimeStr: end,
    use24Hour,
  });

  // return `${startTime} - ${endTime}`;
  return startTime;
};

export function formatDateSSSZ(date: Date = new Date()): string {

    const iso = date.toISOString();

    return iso.replace("Z", "+0000");
}

const COUNTRY_TIMEZONE_MAP: Record<string, string> = {
  IN: "Asia/Kolkata",      // India (IST)
  SG: "Asia/Singapore",   // Singapore
  LK: "Asia/Colombo"      // Sri Lanka
};

function getTimeZoneByCountry(countryCode: string): string {
  return COUNTRY_TIMEZONE_MAP[countryCode] ?? COUNTRY_TIMEZONE_MAP['IN'];
}

export function getDateInTimeZone(date: Date, countryCode: string): Date {

  const timeZone = getTimeZoneByCountry(countryCode);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = Number(parts.find(p => p.type === "year")?.value);
  const month = Number(parts.find(p => p.type === "month")?.value);
  const day = Number(parts.find(p => p.type === "day")?.value);

  return new Date(year, month - 1, day);
}

// Parses a backend timestamp as UTC. Without a zone suffix, `new Date()` would
// read it as the viewer's local time and show the raw UTC clock value.
export function parseUtcDateTime(value: string): Date {
  const normalized = value
    .trim()
    .replace(" ", "T")
    .replace(/([+-]\d{2})(\d{2})$/, "$1:$2");
  const hasTime = normalized.includes("T");
  const hasZone = /(Z|[+-]\d{2}:\d{2})$/i.test(normalized);

  return new Date(hasTime && !hasZone ? `${normalized}Z` : normalized);
}

// Formats a backend timestamp in a business's regional time, using the same country mapping as
// getDateInTimeZone. Without a country code it falls back to the viewer's timezone.
export function formatInRegion(
  value: string,
  countryCode: string | null | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  return parseUtcDateTime(value).toLocaleString("en-IN", {
    ...options,
    timeZone: countryCode ? getTimeZoneByCountry(countryCode) : undefined,
  });
}

export function getTodayPeriodId(timezoneOffset: number): number {

    const nowUtc = new Date();

    const offsetMs = timezoneOffset * 60 * 1000;

    const localTime = new Date(nowUtc.getTime() + offsetMs);

    const yy = String(localTime.getUTCFullYear()).slice(-2);
    const mm = String(localTime.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(localTime.getUTCDate()).padStart(2, "0");

    return parseInt(`${yy}${mm}${dd}`);
}
