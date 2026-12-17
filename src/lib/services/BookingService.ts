import {
  BookingConfirmation,
  ApptSlotListResponse,
  ApptSlotsQueryDto,
  VerifyBookingRequest,
  VerifyBookingResponse,
} from "@/types/ApptSlotsDto";
import { AvailableDay } from "@/types/AvailableDays";
import { confirmBooking, getAvailableDays, getAvailableSlots, onVerifyBooking } from "./clientApi";

export interface BookingRequest {
  bizId: string;
  services: string[];
  date: string;
  time: string;
  customerId: string;
}

export class BookingService {
  static async confirmBooking(
    query: ApptSlotsQueryDto
  ): Promise<BookingConfirmation> {
    try {
      console.log("BookingService -> confirmBooking()", query);

      const summary = await confirmBooking(query);

      return summary;
    } catch (error) {
      console.error("BookingService -> confirmBooking() failed:", error);
      throw error;
    }
  }

  static async getAvailableSlots(
    query: ApptSlotsQueryDto,
    countryCode: string
  ): Promise<ApptSlotListResponse> {
    try {
      console.log("BookingService -> getAvailableSlots()", query);

      const slots = await getAvailableSlots(query,);
      return slots;
    } catch (error) {
      console.error("BookingService -> getAvailableSlots() failed:", error);
      throw error;
    }
  }

static async getAvailableDays(bizId: number): Promise<AvailableDay[]> {
  try {
    console.log("BookingService -> getAvailableDays()", bizId);

    const days = await getAvailableDays(bizId);
    return days;
  } catch (error) {
    console.error("BookingService -> getAvailableDays() failed:", error);
    throw error;
  }
}

static async verifyBooking(
    request: VerifyBookingRequest
  ): Promise<VerifyBookingResponse> {
    try {

      const summary = await onVerifyBooking(request);

      return summary;
    } catch (error) {
      console.error("BookingService -> verifyBooking() failed:", error);
      throw error;
    }
  }
}
