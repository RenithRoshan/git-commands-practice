import { useMemo } from "react";
import {
  COUNTRIES,
  getCountryByAlpha2,
  getCountryByDialCode,
  getDefaultCountry,
  searchCountries,
  getFlagEmoji,
  formatPhone,
  isValidPhone,
} from "@/lib/data/countries";
import { Country } from "@/types/Country";

export function useCountries() {
  return useMemo(
    () => ({
      countries: COUNTRIES,
      getCountryByAlpha2,
      getCountryByDialCode,
      getDefaultCountry,
      searchCountries,
      getFlagEmoji,
      formatPhone,
      isValidPhone,
    }),
    []
  );
}