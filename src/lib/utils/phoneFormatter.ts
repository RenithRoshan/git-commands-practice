interface CountryFormat {
  code: string;
  isoCode: string;
  maxLength: number;
  pattern: RegExp;
  format: (national: string) => string;
}

const countryFormats: CountryFormat[] = [
  {
    code: "+91",
    isoCode: "IN",
    maxLength: 10,
    pattern: /^\+91\d{10}$/,
    format: (national: string) => {
      if (national.length <= 5) return national;
      return `${national.slice(0, 5)} ${national.slice(5)}`;
    },
  },
  {
    code: "+65",
    isoCode: "SG",
    maxLength: 8,
    pattern: /^\+65\d{8}$/,
    format: (national: string) => {
      if (national.length <= 4) return national;
      return `${national.slice(0, 4)} ${national.slice(4)}`;
    },
  }
];

function sanitizePhoneNumber(phone: string): string {
  if (!phone) return "";
  const hasPlus = phone.trim().startsWith("+");
  const digits = phone.replace(/\D/g, "");
  return hasPlus ? `+${digits}` : digits;
}

export interface MaskOptions {
  showStart?: number;
  showEnd?: number;
  maskChar?: string;
  showCountryCode?: boolean;
}

export function formatPhoneWithCountry(
  phone: string,
  isoCountryCode: string
): string {
  if (!phone) return "";

  const country = countryFormats.find(
    (f) => f.isoCode.toUpperCase() === isoCountryCode.toUpperCase()
  );

  if (!country) {
    const sanitized = sanitizePhoneNumber(phone);
    return sanitized.startsWith("+") ? sanitized : `+${sanitized}`;
  }

  const digitsOnly = phone.replace(/\D/g, "");
  const countryDigits = country.code.substring(1);

  let nationalNumber = digitsOnly;
  if (digitsOnly.startsWith(countryDigits)) {
    nationalNumber = digitsOnly.substring(countryDigits.length);
  }

  if (nationalNumber.length > country.maxLength) {
    nationalNumber = nationalNumber.slice(0, country.maxLength);
  }

  const formattedNational = country.format(nationalNumber);
  return `${country.code} ${formattedNational}`;
}

export function formatPhoneNumber(
  phone: string,
  defaultCountryCode = "+91"
): string {
  if (!phone) return "";

  let sanitized = sanitizePhoneNumber(phone);

  // If no country code, check if number starts with a country code digit pattern
  if (!sanitized.startsWith("+")) {
    // Check if it already starts with a known country code (without +)
    let foundCode = false;
    for (const country of countryFormats) {
      const codeDigits = country.code.substring(1); // Remove the +
      if (sanitized.startsWith(codeDigits)) {
        // Number already has country code, just add the +
        sanitized = `+${sanitized}`;
        foundCode = true;
        break;
      }
    }
    
    // If no country code found, add default
    if (!foundCode && defaultCountryCode) {
      const code = defaultCountryCode.startsWith("+")
        ? defaultCountryCode
        : `+${defaultCountryCode}`;
      sanitized = code + sanitized;
    }
  }

  for (const country of countryFormats) {
    if (country.pattern.test(sanitized)) {
      const national = sanitized.substring(country.code.length);
      return `${country.code} ${country.format(national)}`;
    }
  }

  for (const country of countryFormats) {
    if (sanitized.startsWith(country.code)) {
      let national = sanitized.substring(country.code.length);
      if (national.length > country.maxLength) {
        national = national.slice(0, country.maxLength);
      }
      return `${country.code} ${country.format(national)}`;
    }
  }

  const match = sanitized.match(/^(\+\d{1,3})(.*)$/);
  if (match) {
    const [, code, rest] = match;
    const limited = rest.slice(0, 10);
    return `${code} ${limited.replace(/(\d{4})(?=\d)/g, "$1 ")}`.trim();
  }

  return sanitized;
}

export function validatePhoneNumber(
  phone: string,
  countryCode: string
): boolean {
  const sanitized = sanitizePhoneNumber(phone);

  let targetCode = countryCode;
  if (countryCode.length <= 3 && !countryCode.startsWith("+")) {
    const found = countryFormats.find(
      (f) => f.isoCode.toUpperCase() === countryCode.toUpperCase()
    );
    targetCode = found?.code || "+91";
  }

  const country = countryFormats.find((f) => f.code === targetCode);
  if (!country) return false;

  return country.pattern.test(sanitized);
}

export function extractCountryCode(phone: string): string | null {
  const sanitized = sanitizePhoneNumber(phone);
  for (const country of countryFormats) {
    if (sanitized.startsWith(country.code.substring(1)) || sanitized.startsWith(country.code)) {
      return country.code;
    }
  }
  const match = sanitized.match(/^(\+\d{1,3})/);
  return match ? match[1] : null;
}

function maskDigits(
  digits: string,
  showStart: number,
  showEnd: number,
  maskChar: string
): string {
  const len = digits.length;
  if (len <= showStart + showEnd) return digits;

  const start = digits.slice(0, showStart);
  const end = digits.slice(-showEnd);
  const middleLen = len - showStart - showEnd;
  const middle = maskChar.repeat(middleLen > 0 ? middleLen : 0);

  return `${start}${middle}${end}`;
}

function formatMaskedNumber(maskedNational: string, country: CountryFormat): string {
  const part1Length = country.isoCode === "IN" ? 5 : country.isoCode === "SG" ? 4 : 5;
  
  if (maskedNational.length <= part1Length) {
    return maskedNational;
  }
  
  return `${maskedNational.slice(0, part1Length)} ${maskedNational.slice(part1Length)}`;
}

export function maskPhoneNumber(
  phone: string,
  options: MaskOptions = {}
): string {
  if (!phone) return "";

  const {
    showStart = 0,
    showEnd = 4,
    maskChar = "*",
    showCountryCode = true,
  } = options;

  const sanitized = sanitizePhoneNumber(phone);
  const countryCode = extractCountryCode(sanitized) || "+91";

  let nationalDigits = sanitized;
  if (sanitized.startsWith(countryCode)) {
    nationalDigits = sanitized.substring(countryCode.length);
  } else if (sanitized.startsWith(countryCode.substring(1))) {
    nationalDigits = sanitized.substring(countryCode.length - 1);
  }

  const country = countryFormats.find((f) => f.code === countryCode) || countryFormats[0];

  const maskedNational = maskDigits(nationalDigits, showStart, showEnd, maskChar);
  const formattedNational = formatMaskedNumber(maskedNational, country);

  if (!showCountryCode) {
    const visibleCountry =
      countryCode.length >= 3
        ? countryCode[0] + maskChar + countryCode.slice(2)
        : countryCode[0] + maskChar;
    return `${visibleCountry} ${formattedNational}`;
  }

  return `${countryCode} ${formattedNational}`;
}

export function formatAndMaskPhone(
  phone: string,
  isoCountryCode?: string,
  maskOptions?: MaskOptions
): string {
  if (!phone) return "";

  const formatted = isoCountryCode
    ? formatPhoneWithCountry(phone, isoCountryCode)
    : formatPhoneNumber(phone);

  if (maskOptions) {
    return maskPhoneNumber(phone, maskOptions);
  }

  return formatted;
}

export function getISOCodeByCode(
  code: string
): string {

  let codeWithPlus = code;
  if (!code.startsWith('+')) {
    codeWithPlus = '+' + code;
  }

  const country = countryFormats.find(
    (f) => f.code === codeWithPlus
  );

  return country?.isoCode ?? 'IN';
}

export function getPhoneLengthByDialCode(
  dialCode: string
): number {

  let codeWithPlus = dialCode;
  if (!dialCode.startsWith('+')) {
    codeWithPlus = '+' + dialCode;
  }

  const country = countryFormats.find(
    (f) => f.code === codeWithPlus
  );

  return country?.maxLength ?? 10;
}
