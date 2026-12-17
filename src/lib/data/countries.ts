import rawCountries from "../../../public/data/countries.json";
import { Country } from "@/types/Country";

export const COUNTRIES: Country[] = (rawCountries as Country[]).filter(c => c.isActive);

export const getCountryByAlpha2 = (alpha2: string): Country | undefined => {
  return COUNTRIES.find(c => c.alpha2.toUpperCase() === alpha2.toUpperCase());
};

export const getCountryByDialCode = (dialCode: string): Country | undefined => {
  return COUNTRIES.find(c => c.dialCode === dialCode.replace("+", ""));
};

export const getCountryByCountryCode = (countryCode: string): Country | undefined => {
  return COUNTRIES.find(c => c.alpha2 === countryCode);
};
export const getCountryByCurrencySymbol = (currency?: string): Country | undefined => {
  if (currency === undefined) {
    return COUNTRIES[0];
  }

  return COUNTRIES.find(c => c.currSymbol === currency);
};

export const getDefaultCountry = (): Country => {
  return getCountryByAlpha2("IN") || COUNTRIES[0];
};

export const searchCountries = (query: string): Country[] => {
  if (!query.trim()) return COUNTRIES;
  const q = query.toLowerCase();
  return COUNTRIES.filter(
    c =>
      c.name.toLowerCase().includes(q) ||
      c.dialCode.includes(q) ||
      c.alpha2.toLowerCase().includes(q) ||
      c.sortName.toLowerCase().includes(q)
  );
};

export const getFlagEmoji = (alpha2: string): string => {
  const country = getCountryByAlpha2(alpha2);
  return country?.flagEmoji || "🌍";
};

export const formatFullPhone = (
  value: string,
  country: Country | null
): string => {
  if (!country) return value.replace(/\D/g, "");

  const cleaned = value.replace(/\D/g, "");
  const dialCode = country.dialCode;

  // Remove dial code if user already typed it
  const nationalNumber = cleaned.startsWith(dialCode)
    ? cleaned.slice(dialCode.length)
    : cleaned;

  const formattedNational = formatPhone(nationalNumber, country);

  return `+${dialCode} ${formattedNational}`;
};

export const formatPhone = (value: string, country: Country | null): string => {
  if (!country) return value.replace(/\D/g, "");
  const cleaned = value.replace(/\D/g, "");
  const max = country.phLength;

  if (country.phFormat) {
    let formatted = "";
    let idx = 0;
    for (const char of country.phFormat) {
      if (idx >= cleaned.length) break;
      if (char === "#") {
        formatted += cleaned[idx++];
      } else {
        formatted += char;
      }
    }
    return formatted;
  }

  return cleaned.slice(0, max);
};

export const isValidPhone = (value: string, country: Country | null): boolean => {
  if (!country) return value.replace(/\D/g, "").length >= 8;
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length !== country.phLength) return false;
  return country.mobilePatterns.some(p => cleaned.startsWith(p));
};

export const getFullPhLengthByAlpha2 = (alpha2: string): number => {

  const country = getCountryByAlpha2(alpha2);

  return (country?.phLength ?? 10) + (country?.dialCode?.length ?? 2);
}
