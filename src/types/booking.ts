import { ReviewBreakDown } from "./BillDataVM";

export type BookingStatusCode = 
  | '' | 'DR' | 'BO' | 'CL' | 'SE' | 'QU' 
  | 'PE' | 'CO' | 'MI' | 'DC' | 'LE' | 'CA';

export interface StatusInfo {
  text: string;
  color: string;
  bgColor: string;
  icon: any;
  title: string;
  description: string;
  order: number;
}

export interface BookingData {
  bizId: number;
  bizHash: string;         
  bookingId: number;
  operId: number;
  bizName: string;
  image: string;           
  bizType: string;
  slugName: string;
  status: BookingStatusCode;          
  bookingDate: string;      
  items: ServiceItem[];
  phone: string;
  countryCode: string;      
  allowBooking: boolean;
  urlHash: string;
  landmark:string;
  code?:string

  review: ReviewInfo | null; 
  earnPoints: number | null;
  reviewStatus: string | null;
}

export interface ServiceItem {
  id: number;
  name: string;
  price: string;            
  duration: number;          
}

export interface ReviewInfo {
  reviewId: number;
  rating: number;           
  comments: string;
  hostReply: string;
  status: string;           
  reviewBD: ReviewBreakDown[];
}

