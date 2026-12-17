import { ReviewBreakdownValue } from "@/lib/utils/ReviewBreakDown"
import { Address, ReviewBreakDown } from "./BillDataVM"

export interface ReviewResponse {
  reviewId: number;
  status: string;
  accessToken?: string | null;
  pointsEarned: number | null;
  rating: number;
  phone?: string;
}

export interface ReviewVm {
  reviewId: number
  billId?:number
  bookingId?:number
  date?: string
  code?: string;
  bizInfo: {
    name: string
    logo: string
    bizId:number
    operId:number
    address?: Address
    countryCode?: string;
    landmark?:string;
    urlHash?: string;
    slugName?: string;
  }
  agentName: string | null
  overallRating: number
  formattedOverallRating: string
  filledStars: number
  hasHalfStar: boolean
  comments: string
  reply: string
  reviewBreakdown: ReviewBreakDown[]
  reviewedItems: ReviewedItem[]
  ratingDate: string | null
  hasReview: boolean  
  reviewStatus: string | null
}

export interface ReviewedItem {
  id: number
  name: string
}

