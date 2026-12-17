export interface CreateNewBizPayload {
  ownerName: string;
  ownerPhone: string;
  countryCode: string;
  loginId: string;
  bizTypeId: string;
  bizName: string;
  landmark: string;
  description: string;
  latitude: number;
  longitude: number;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  location: string;
  posSubsc: number;
  enableLoyaltyPoints: boolean;
  enablePaidSMS: boolean;
  enablePaidWhatsApp: boolean;
  enablePaidEmail: boolean;
  walletTopUp: number;
}