import { InterestLevel } from "@/enums/EnqInterestLevel";

export interface SendEnquiry {
  bizId: number;
  custId: number;
  enqNo: number;
  phone: string;
  dialCode?: string
  custName: string;
  location?: string;
  enqFor: string;
  srcChannel: string;
  campId?: number;
  campName?: string;
  services?: EnqServices[];
  details?: string;
  thdStatus: string;
  interest: InterestLevel;
  followUpDate?: string;
  enquiredOn?: string;
  enqForTime?: string;
  attnStaffId: number;
  attnChannel: string;
  accessToken?: string;
  firstTimeUser?: number;

  /** 🔹 Missing fields added */
  visitStatus?: string;
  status?: number;
  stage?: number;
  leadValue?: number;
  lostReason?: string | null;
  lastEnquiredOn?: string;
  latitude?: number;
  longitude?: number;
  lastThread?: EnquiryThread;
  threadCount?: number;
}

export interface EnquiryThread {
  bizId: number;
  custId: number;
  enqNo: number;
  threadNo: number;
  attnStaffId: number;
  attnChannel: string;
  details?: string;
  enqForTime?: string;
  interest: number;
  status: string;
  stage: number;
  lostReason?: string | null;
  followUpDate?: string;
  enquiredOn?: string;
  initBy: string;
}


export interface EnqServices {
  id: number;
  name: string;
}