export interface BankMeta {
  id: string;
  bankName: string;
  ifscPrefix: string;
  accountMinLength: number;
  accountMaxLength: number;
  accountNumberType: "numeric" | "alphanumeric";
}

export const IndianBankMasterList: BankMeta[] = [
  {
    id: "sbi",
    bankName: "State Bank of India",
    ifscPrefix: "SBIN",
    accountMinLength: 11,
    accountMaxLength: 17,
    accountNumberType: "numeric",
  },

  {
    id: "hdfc",
    bankName: "HDFC Bank",
    ifscPrefix: "HDFC",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "icici",
    bankName: "ICICI Bank",
    ifscPrefix: "ICIC",
    accountMinLength: 12,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "axis",
    bankName: "Axis Bank",
    ifscPrefix: "UTIB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "pnb",
    bankName: "Punjab National Bank",
    ifscPrefix: "PUNB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "bob",
    bankName: "Bank of Baroda",
    ifscPrefix: "BARB",
    accountMinLength: 10,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "canara",
    bankName: "Canara Bank",
    ifscPrefix: "CNRB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "union",
    bankName: "Union Bank of India",
    ifscPrefix: "UBIN",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "boi",
    bankName: "Bank of India",
    ifscPrefix: "BKID",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "idbi",
    bankName: "IDBI Bank",
    ifscPrefix: "IBKL",
    accountMinLength: 10,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "indusind",
    bankName: "IndusInd Bank",
    ifscPrefix: "INDB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "yes",
    bankName: "Yes Bank",
    ifscPrefix: "YESB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "idfc-first",
    bankName: "IDFC First Bank",
    ifscPrefix: "IDFB",
    accountMinLength: 11,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "kotak",
    bankName: "Kotak Mahindra Bank",
    ifscPrefix: "KKBK",
    accountMinLength: 10,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "maharashtra",
    bankName: "Bank of Maharashtra",
    ifscPrefix: "MAHB",
    accountMinLength: 11,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "central",
    bankName: "Central Bank of India",
    ifscPrefix: "CBIN",
    accountMinLength: 10,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "indian",
    bankName: "Indian Bank",
    ifscPrefix: "IDIB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "psb",
    bankName: "Punjab & Sind Bank",
    ifscPrefix: "PSIB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "uco",
    bankName: "UCO Bank",
    ifscPrefix: "UCBA",
    accountMinLength: 10,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "south-indian",
    bankName: "South Indian Bank",
    ifscPrefix: "SIBL",
    accountMinLength: 10,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "federal",
    bankName: "Federal Bank",
    ifscPrefix: "FDRL",
    accountMinLength: 9,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "rbl",
    bankName: "RBL Bank",
    ifscPrefix: "RATN",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "city-union",
    bankName: "City Union Bank",
    ifscPrefix: "CIUB",
    accountMinLength: 10,
    accountMaxLength: 15,
    accountNumberType: "numeric",
  },

  {
    id: "karur-vysya",
    bankName: "Karur Vysya Bank",
    ifscPrefix: "KVBL",
    accountMinLength: 9,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "tmb",
    bankName: "Tamilnad Mercantile Bank",
    ifscPrefix: "TMBL",
    accountMinLength: 10,
    accountMaxLength: 15,
    accountNumberType: "numeric",
  },

  {
    id: "au-small-finance",
    bankName: "AU Small Finance Bank",
    ifscPrefix: "AUBL",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "bandhan",
    bankName: "Bandhan Bank",
    ifscPrefix: "BDBL",
    accountMinLength: 9,
    accountMaxLength: 16,
    accountNumberType: "numeric",
  },

  {
    id: "csb",
    bankName: "CSB Bank Limited",
    ifscPrefix: "CSBK",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "dcb",
    bankName: "DCB Bank",
    ifscPrefix: "DCBL",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "saraswat",
    bankName: "Saraswat Bank",
    ifscPrefix: "SRCB",
    accountMinLength: 9,
    accountMaxLength: 18,
    accountNumberType: "numeric",
  },

  {
    id: "boa",
    bankName: "Bank of America",
    ifscPrefix: "BOFA",
    accountMinLength: 8,
    accountMaxLength: 18,
    accountNumberType: "alphanumeric",
  },

  {
    id: "citi",
    bankName: "Citibank N.A.",
    ifscPrefix: "CITI",
    accountMinLength: 8,
    accountMaxLength: 18,
    accountNumberType: "alphanumeric",
  },

  {
    id: "scb",
    bankName: "Standard Chartered Bank",
    ifscPrefix: "SCBL",
    accountMinLength: 8,
    accountMaxLength: 18,
    accountNumberType: "alphanumeric",
  },

  {
    id: "deutsche",
    bankName: "Deutsche Bank",
    ifscPrefix: "DEUT",
    accountMinLength: 8,
    accountMaxLength: 18,
    accountNumberType: "alphanumeric",
  },

  {
    id: "hsbc",
    bankName: "HSBC Bank",
    ifscPrefix: "HSBC",
    accountMinLength: 8,
    accountMaxLength: 18,
    accountNumberType: "alphanumeric",
  },
];

export const getBankByIFSC = (ifsc: string): BankMeta | null => {
  if (!ifsc || ifsc.length < 4) return null;

  const prefix = ifsc.substring(0, 4).toUpperCase();
  return (
    IndianBankMasterList.find((bank) => bank.ifscPrefix === prefix) ?? null
  );
};

export const getIFSCByBankName = (bankName: string): string | null => {
  if (!bankName) return null;

  const bank = IndianBankMasterList.find(
    (b) => b.bankName.toLowerCase() === bankName.toLowerCase(),
  );

  return bank?.ifscPrefix ?? null;
};
