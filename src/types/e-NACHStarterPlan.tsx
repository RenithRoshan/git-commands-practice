import { PayPeriod } from "@/enums/PayPeriod";

export interface StarterPlanResponse {
  success: boolean;
  data: StarterPlanData;
}

export interface StarterPlanData {
  subscId: number;
  reqId: number;
  name: string;
  phone: string;
  email: string;
  planName: string;
  description: string;
  planPrice: number;
  payPeriod: PayPeriod | string;
}