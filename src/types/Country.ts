export interface Country {
  id: number;
  sortName: string;
  alpha2: string;
  alpha3: string;
  numeric: string;
  name: string;
  dialCode: string;
  phLength: number;
  phFormat: string;
  mobilePatterns: string[];
  exampleNational: string;
  exampleInternational: string;
  currSymbol: string;
  currencyCode: string;
  currencyName: string;
  tzOffset: number;
  languages: string[];
  flagEmoji: string;
  capital: string;
  region: string;
  numFormat: string;
  currFormat: string;
  defaultLocale: string;
  createdAt: string;
  updatedAt: string | null;
  isActive: boolean;
}