"use client";

import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Check, X, Search } from "lucide-react";
import { Country } from "@/types/Country";
import { useCountries } from "@/lib/hooks/useCountries";

interface PhoneNumberInputProps {
  onPhoneChange: (data: {
    phoneNumber: string;
    countryCode: string;
    fullPhoneNumber: string;
    isValid: boolean;
  }) => void;
  defaultPhoneNo?: string;
  defaultCountryCode?: string;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
  className?: string;
  customLabelClass?: string;
}

const PhoneNumberInputV2: React.FC<PhoneNumberInputProps> = ({
  onPhoneChange,
  defaultPhoneNo = "",
  defaultCountryCode = "IN",
  disabled = false,
  error,
  placeholder = "Enter phone number",
  className = "",
  customLabelClass,
}) => {
  const { isValidPhone, getDefaultCountry, formatPhone, searchCountries } =
    useCountries();

  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);

  const [phoneNumber, setPhoneNumber] = useState(defaultPhoneNo);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const country = defaultCountryCode
      ? searchCountries(defaultCountryCode)[0]
      : getDefaultCountry();

    if (!country) return;

    setSelectedCountry(country);

    // If there is an initial phone number, format and validate it immediately
    const initialFormatted = formatPhone(defaultPhoneNo, country);
    setPhoneNumber(initialFormatted);

    const cleaned = initialFormatted.replace(/\D/g, "");
    const isValid = validatePhone(initialFormatted, country);

    // Notify parent so the "Get OTP" button is enabled/valid
    onPhoneChange({
      phoneNumber: cleaned,
      countryCode: country.alpha2,
      fullPhoneNumber: cleaned ? `${country.dialCode}${cleaned}` : "",
      isValid,
    });
  }, [defaultCountryCode, defaultPhoneNo]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        const searchInput =
          document.querySelector<HTMLInputElement>("#country-search");
        searchInput?.focus();
      }, 100);
    }
  }, [isOpen]);

  const formatPhoneNumber = (value: string, country: Country | null) => {
    return formatPhone(value, country);
  };

  const validatePhone = (value: string, country: Country | null) => {
    if (!country) return false;
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length !== country.phLength) return false;
    return country.mobilePatterns.some((pattern) =>
      cleaned.startsWith(pattern),
    );
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedCountry) return;

    const raw = e.target.value;
    const formatted = formatPhoneNumber(raw, selectedCountry);
    setPhoneNumber(formatted);

    const cleaned = formatted.replace(/\D/g, "");
    const isValid = validatePhone(formatted, selectedCountry);

    onPhoneChange({
      phoneNumber: cleaned,
      countryCode: selectedCountry.alpha2,
      fullPhoneNumber: cleaned ? `${selectedCountry.dialCode}${cleaned}` : "",
      isValid,
    });
  };

  const selectCountry = (country: Country) => {
    setSelectedCountry(country);
    setPhoneNumber("");
    setIsOpen(false);
    setSearchQuery("");

    onPhoneChange({
      phoneNumber: "",
      countryCode: country.alpha2,
      fullPhoneNumber: "",
      isValid: false,
    });

    inputRef.current?.focus();
  };

  const filteredCountries = searchCountries(searchQuery);
  const isValid = selectedCountry
    ? isValidPhone(phoneNumber, selectedCountry)
    : false;

  return (
    <div className={`w-full ${className}`}>
      <label
        className={`block text-sm font-medium text-gray-700 mb-1 ${customLabelClass}`}
      >
        Phone Number
      </label>

      <div
        className={`
          flex items-center border rounded-lg overflow-hidden bg-white transition-all duration-200
          ${
            disabled
              ? "opacity-60 cursor-not-allowed bg-gray-50"
              : error
                ? "border-red-500 ring-1 ring-red-500/30"
                : isValid
                  ? "border-green-500 ring-1 ring-green-500/30"
                  : "border-gray-300 hover:border-gray-400 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500/30"
          }
        `}
      >
        <button
          type="button"
          onClick={() => !disabled && setIsOpen(true)}
          disabled={disabled}
          className={`
            flex items-center sm:gap-2 px-2.5 py-2.5
            min-w-[50px]
            border-r border-gray-200
            hover:bg-gray-50 active:bg-gray-100
            transition-colors duration-150
            focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/40
            disabled:opacity-50 disabled:pointer-events-none
            touch-manipulation
          `}
          aria-expanded={isOpen}
          aria-label="Select country code"
        >
          {selectedCountry ? (
            <>
             
              <span className="text-xl sm:block hidden">{selectedCountry.flagEmoji}</span>
              <span className="font-medium text-gray-800 tabular-nums">
                +{selectedCountry.dialCode}
              </span>
            </>
          ) : (
            <span className="text-gray-400">Code</span>
          )}
        </button>

        <div className="relative flex-1 min-w-0">
          <input
            ref={inputRef}
            type="tel"
            value={phoneNumber}
            onChange={handlePhoneChange}
            placeholder={placeholder}
            disabled={disabled || !selectedCountry}
            className={`
              w-full px-3 sm:px-4 py-2.5 sm:py-3
              bg-transparent outline-none
              text-base sm:text-lg font-medium text-gray-800
              placeholder-gray-400 placeholder:text-sm sm:placeholder:text-base
              tracking-wide
              disabled:opacity-60 disabled:cursor-not-allowed
            `}
            inputMode="tel"
            autoComplete="tel-national"
          />

          {isValid && !disabled && (
            <Check
              size={18}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-green-600 pointer-events-none"
            />
          )}
        </div>
      </div>

      {error && (
        <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1.5">
          {error}
        </p>
      )}

      {isOpen && !disabled && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setIsOpen(false)}
        >
          <div
            className={`
              w-full max-w-md max-h-[90vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col
              sm:max-w-lg md:max-w-xl
            `}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                Select Country
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                aria-label="Close"
              >
                <X size={20} className="text-gray-600" />
              </button>
            </div>

            <div className="p-4 border-b">
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="country-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search country or code..."
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
                  autoFocus
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto min-h-[200px]">
              {filteredCountries.length === 0 ? (
                <div className="py-12 text-center text-gray-500 text-sm">
                  No countries found
                </div>
              ) : (
                filteredCountries.map((country) => (
                  <button
                    key={country.id}
                    type="button"
                    onClick={() => selectCountry(country)}
                    className={`
                      w-full flex items-center justify-between px-5 py-3.5 btn-border-remove
                      hover:bg-blue-50 active:bg-blue-100 transition-colors text-left
                      ${selectedCountry?.id === country.id ? "bg-blue-50" : ""}
                    `}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl flex-shrink-0">
                        {country.flagEmoji}
                      </span>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {country.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          +{country.dialCode}
                        </div>
                      </div>
                    </div>

                    {selectedCountry?.id === country.id && (
                      <Check
                        size={20}
                        className="text-blue-600 flex-shrink-0"
                      />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhoneNumberInputV2;
