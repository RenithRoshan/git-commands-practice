"use client";

import { useEffect, useRef, useState } from "react";
import DatePicker from "./DatePicker";
import SelectedService from "./SelectedService";
import ChooseTimeSlot from "./ChooseTimeSlot";
import GuestCheckoutModal, { AuthAction } from "./GuestCheckoutModal";
import { useCart } from "@/context/cart_context";
import { useAuth } from "@/context/AuthContext";
import { BookingService } from "@/lib/services/BookingService";
import { toSpringBootDateTime } from "@/lib/utils/timeUtils";
import {
  BookingConfirmation,
  isPaymentDue,
  ApptSlotListResponse,
  ApptSlot,
} from "@/types/ApptSlotsDto";
import { SendEnquiry } from "@/types/EnquiryDto";
import { sendEnquiry } from "@/lib/services/clientApi";
import { UserActionCode } from "@/types/UserAction";
import { storeUserAction } from "@/lib/utils/utils";
import { motion } from "framer-motion";
import { useSnackbar } from "@/context/SnackbarContext";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";
import {
  CustomBorderButton,
  CustomButton,
} from "@/app/ui/components/alert/CustomButton";
import AppColor from "@/lib/config/AppColors";
import { ColorScheme } from "@/types/BizInfo";
import {
  saveBookingSelection,
  takeSelectionForResume,
} from "@/lib/utils/bookingSelection";

export default function BookingForm({
  bizId,
  slugName,
  campId,
  countryCode,
  bookingId,
  onSuccess,
  onAddMore,
  onClose,
  onSelectionChange,
  enqSpecific,
  reschedSvcDate,
  askNotes,
  canBook = true,
  colorScheme,
  // Whether this business is configured to require payment to confirm a booking
  // (bizProfile.features.requiresPayment). Defaults to true so a caller that hasn't been
  // updated to pass it keeps today's behavior rather than silently losing the feature.
  requiresPayment = true,
}: {
  bizId: number;
  slugName: string;
  campId?: number;
  bookingId?: number;
  countryCode: string;
  onSuccess?: (summary: BookingConfirmation) => void;
  onAddMore: () => void;
  onClose: () => void;
  onSelectionChange?: (date: string, time: string) => void;
  enqSpecific?: boolean;
  reschedSvcDate?: string;
  colorScheme?: ColorScheme;
  askNotes?: string;
  canBook?: boolean;
  requiresPayment?: boolean;
}) {
  const { user, isAuthenticated, checkSession } = useAuth();
  const {
    items,
    clearCurrentCart,
    roiId,
    setroiId,
    addItem,
    formatItemsWithLimit,
    activeBizSlug,
  } = useCart();
  const isSingleOffer = items.length === 1 && items[0].isOffer;
  const singleOffer = isSingleOffer ? items[0] : null;
  const isMobile = useMediaQuery(breakpoints.mobile);

  const roiIdRef = useRef(roiId);
  const itemsRef = useRef(items);

  console.log("BookingForm rendered with campId:", items, campId);
  const { setSnackbar } = useSnackbar();

  const [authAction, setAuthAction] = useState<AuthAction>(null);
  const [showGuestModal, setShowGuestModal] = useState(false);

  const [date, setDate] = useState<Date>();
  const [backendDateStr, setBackendDateStr] = useState<string>();
  const [slots, setSlots] = useState<ApptSlot[]>();
  const [isServiceLoading, setServiceLoading] = useState(false);
  const [isSlotsLoading, setIsSlotsLoading] = useState(false);
  const [errorText, setErrorText] = useState<string>();

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");

  /*
    Puts the date back when the customer has been sent here to resume an expired booking.

    The services travel in the cart, which is shared and already restored by the time this
    mounts; the date has no such home - it lives in this component's own state - so it is
    handed over through storage instead. Consumed on read, so changing the date afterwards
    sticks rather than being overwritten on a later visit.

    Deliberately not `setSelectedTime`: the slot they had is the one that expired and may well
    be taken now, so the date is offered as a starting point and the time is chosen afresh.
  */
  useEffect(() => {
    const resumed = takeSelectionForResume();
    if (resumed?.date) setSelectedDate(resumed.date);
  }, []);
  const [notes, setNotes] = useState(askNotes || "");

  const enqServices = items.map((i) => ({ id: i.id, name: i.name }));
  const enqForText = formatItemsWithLimit(items, 150);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isEnquiryLoading, setIsEnquiryLoading] = useState(false);
  const [isBookingLoading, setIsBookingLoading] = useState(false);

  useEffect(() => {
    roiIdRef.current = roiId;
    console.log("roiId actually changed →→→→→→→", roiId);
  }, [roiId]);

  useEffect(() => {
    return () => {
      setroiId(undefined);
    };
  }, []);

  useEffect(() => {
    itemsRef.current = items;
    console.log("items changed →→→→→→→", items);
  }, [items]);

  useEffect(() => {
    onSelectionChange?.(selectedDate, selectedTime);
  }, [selectedDate, selectedTime]);

  const handleDateChange = async (
    selectedDate: Date,
    backendFormattedDate?: string,
  ) => {
    setDate(selectedDate);
    setBackendDateStr(backendFormattedDate);
    setSelectedTime("");

    if (!enqSpecific) {
      try {
        setIsSlotsLoading(true);
        setServiceLoading(campId != undefined);
        setErrorText(undefined);
        const currentRoiId = roiIdRef.current;
        const currentServiceIds = itemsRef.current.map((i) => i.id);
        console.log("slot roiId ", currentRoiId);
        console.log("slot campId ", campId);
        console.log("slot itemIds ", currentServiceIds);

        const availableSlots = await BookingService.getAvailableSlots(
          {
            bizId,
            itemIds: currentServiceIds,
            date: backendFormattedDate || toSpringBootDateTime(selectedDate),
            roiId: currentRoiId,
            campId: currentRoiId != null ? undefined : campId,
          },
          countryCode,
        );

        setSlots(availableSlots.slots.length ? availableSlots.slots : []);

        if (
          availableSlots !== undefined &&
          availableSlots.campInfo !== undefined &&
          availableSlots.campInfo !== null &&
          availableSlots.campInfo?.offerInfo !== undefined &&
          availableSlots.campInfo?.offerInfo !== null
        ) {
          console.log("Received campaign info:", availableSlots.campInfo);
          setroiId(availableSlots.campInfo.roiId);
          const offer = availableSlots.campInfo.offerInfo;
          addItem(
            {
              id: offer.itemId,
              name: offer.header,
              price: offer.regularPrice || 0,
              duration: offer.duration || 0,
              isOffer: true,
              offerId: availableSlots.campInfo.offerId,
              offerPrice: offer.offerPrice,
              imageUrl: offer.image,
              offerDescription: offer.details,
            },
            slugName,
          );
        }
      } catch (err: any) {
        const message =
          err?.code === "appointment_not_available_for_given_date"
            ? "Sorry, no appointments available for the selected date."
            : err?.message || "Failed to load slots.";

        setSlots([]);
        setErrorText(message);
        setSnackbar({ open: true, message, severity: "error" });
      } finally {
        setIsSlotsLoading(false);
        setServiceLoading(false);
      }
    }
  };

  const handleConfirmClick = async () => {
    if (!selectedTime) {
      setSnackbar({
        open: true,
        message: "Please select a time slot",
        severity: "error",
      });
      return;
    }

    const isValid = await checkSession();

    const isSingleOffer = items.length === 1 && items[0].isOffer;
    if (isSingleOffer) {
      storeUserAction(bizId, UserActionCode.OFFER_BOOK_SUBMIT);
    } else {
      storeUserAction(bizId, UserActionCode.BOOKING_SUBMIT);
    }

    if (!isAuthenticated || !user || !isValid) {
      console.info("User not authenticated, showing guest modal");

      setAuthAction("BOOKING");
      setShowGuestModal(true);
      return;
    }

    try {
      setIsBookingLoading(true);
      const currentServiceIds = itemsRef.current.map((i) => i.id);

      const summary = await BookingService.confirmBooking({
        bizId,
        itemIds: currentServiceIds,
        dateTime: selectedTime,
        notes: notes,
        bookingId: bookingId ?? 0,
        roiId: roiId,
        joinType: 64,
        // Only require payment on a brand-new booking - editing/rescheduling an
        // existing (already-paid) booking shouldn't demand a second payment - and only
        // when this business is actually configured to require it.
        requiresPayment: !bookingId && requiresPayment,
      });

      /*
        No toast when the booking still has to be paid for.

        It is not confirmed yet, and saying so twice - a success toast here, then a checkout,
        then the real confirmation dialog once the money clears - tells the customer they are
        finished at the exact moment they are not. The payment page owns the outcome from here.
      */
      if (!isPaymentDue(summary)) {
        setSnackbar({
          open: true,
          message: "Booking confirmed successfully!",
          severity: "success",
        });
      }
      /*
        Copied out before resetFields() destroys it.

        A pending-payment booking is not finished - the customer still has to pay, and that
        payment can fail or its slot hold can expire. When it does, sending them back to an
        empty cart to reselect the same services and date is the surest way to lose the
        booking entirely. So the choice is parked against the bill it created, ready for the
        payment page to put back.

        Only for "PP": any other status means the booking is confirmed and there is nothing
        left to resume.
      */
      if (isPaymentDue(summary) && summary.billHash) {
        saveBookingSelection(summary.billHash, {
          items: itemsRef.current,
          bizSlug: activeBizSlug ?? undefined,
          date: selectedDate,
        });
      }

      resetFields();
      onSuccess?.(summary);
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.message || "Booking failed",
        severity: "error",
      });
    } finally {
      setIsBookingLoading(false);
      // handleClose(); dont close here
    }
  };

  const handleCreateEnquiry = async () => {
    if (isEnquiryLoading) return;

    const isSingleOffer = items.length === 1 && items[0].isOffer;
    if (isSingleOffer) {
      storeUserAction(bizId, UserActionCode.OFFER_ENQ_SUBMIT);
    } else {
      storeUserAction(bizId, UserActionCode.ENQ_SUBMIT);
    }

    if (!isAuthenticated) {
      setAuthAction("ENQUIRY");
      setShowGuestModal(true);
      return;
    }

    try {
      setIsEnquiryLoading(true);

      const enq: SendEnquiry = {
        bizId,
        phone: user.phone,
        custName: user.name,
        enqFor: enqForText,
        srcChannel: "BP",
        services: enqServices,
        details: notes,
        interest: 3,
        enquiredOn: toSpringBootDateTime(new Date()),
        enqForTime: backendDateStr || (date ? toSpringBootDateTime(date) : ""),
        custId: 0,
        enqNo: 0,
        thdStatus: "A",
        attnStaffId: 0,
        attnChannel: "B",
      };

      await sendEnquiry(enq);

      setSnackbar({
        open: true,
        message: "Enquiry created successfully!",
        severity: "success",
      });

      resetFields();
    } catch (err: any) {
      setSnackbar({
        open: true,
        message: err?.message || "Enquiry failed",
        severity: "error",
      });
    } finally {
      setIsEnquiryLoading(false);
      onClose();
    }
  };

  const handleClose = () => {
    onClose();
  };

  const resetFields = () => {
    setNotes("");
    clearCurrentCart();
  };

  const datePickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSingleOffer) return;

    if (!isMobile) return;

    const timer = setTimeout(() => {
      if (datePickerRef.current) {
        datePickerRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
          inline: "nearest",
        });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [isSingleOffer]);

  // A new booking requires payment upfront to hold the slot, so the button should say
  // so up front rather than reading like booking is confirmed before payment happens.
  // Editing/rescheduling an existing booking doesn't require a new payment, and neither
  // does a business that isn't configured to require it.
  const requiresPaymentToBook = !bookingId && requiresPayment;

  const bookButtonText = isBookingLoading ? (
    <>
      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
      {requiresPaymentToBook ? "Processing..." : "Booking..."}
    </>
  ) : requiresPaymentToBook ? (
    "PAY & CONFIRM"
  ) : (
    "BOOK"
  );

  const enquiryButtonText = isEnquiryLoading ? (
    <>
      <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
      Sending...
    </>
  ) : (
    "SEND ENQUIRY"
  );

  const btnBg = colorScheme?.primary ?? AppColor.primary;
  const btnTextColor = colorScheme?.onPrimary ?? AppColor.white;
  const btnHover = colorScheme?.primaryLight ?? AppColor.primaryBase;

  return (
    <div
      className={`booking-container ${isMobile ? "max-h-[1400px]" : "max-h-[700px]"}`}
    >
      <div
        className={`w-full grid grid-cols-1 ${
          enqSpecific ? "lg:grid-cols-2" : "lg:grid-cols-3"
        } gap-4 md:gap-6 md:mb-4`}
        style={{ flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}
      >
        <SelectedService
          onAddMore={onAddMore}
          reschedSvcDate={reschedSvcDate}
          isLoading={isServiceLoading}
          colorScheme={colorScheme}
        />

        <div
          ref={datePickerRef}
          className="scroll-target min-h-0 h-full flex flex-col"
        >
          <DatePicker
            colorScheme={colorScheme}
            reschedSvcDate={reschedSvcDate}
            onDateChange={handleDateChange}
            bizId={bizId}
            onSelectDate={(dateStr) => setSelectedDate(dateStr)}
            campId={campId}
            countryCode={countryCode}
          />
        </div>

        {!enqSpecific && (
          <ChooseTimeSlot
            date={date}
            slots={slots}
            countryCode={countryCode}
            errorText={errorText}
            isLoading={isSlotsLoading}
            onSelect={(slot) => setSelectedTime(slot)}
            reschedSvcDate={reschedSvcDate}
            campId={campId}
            colorScheme={colorScheme}
          />
        )}
      </div>

      <div className="w-full flex-shrink-0 flex flex-col gap-4 sm:gap-6 md:gap-[30px]">
        <textarea
          ref={textareaRef}
          placeholder="Add additional notes..."
          className="p-2 rounded-md border border-primary text-lg placeholder:font-normal placeholder:tracking-normal font-medium 
          tracking-wider text-gray-700 focus:outline-none bg-white w-full resize-none overflow-hidden"
          value={notes}
          rows={2}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
          }}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex flex-row gap-4 justify-end font-medium">
          <div className="hidden sm:block">
            <CustomBorderButton
              children={"CLOSE"}
              onClick={handleClose}
              btnBgStyle={AppColor.white}
              className="min-w-40 py-2 rounded-lg border-2 hover:bg-gray-50 font-bold text-gray-700 "
            />
          </div>

          {!enqSpecific && canBook && (
            <CustomButton
              children={bookButtonText}
              disabled={isBookingLoading || !selectedTime || isSlotsLoading}
              onClick={handleConfirmClick}
              btnBgStyle={btnBg}
              btnTextSTyle={btnTextColor}
              btnHoverStyle={btnHover}
              className={`btn-border-remove btn-primary-fill
                font-medium whitespace-nowrap p-2 rounded-lg transition-all duration-200
                shadow-md hover:shadow-lg
                disabled:bg-gray-400 disabled:cursor-not-allowed
                flex items-center justify-center gap-2
                ${requiresPaymentToBook ? "w-44" : "w-36"}`}
            />
          )}

          {enqSpecific !== false && (
            <CustomButton
              children={enquiryButtonText}
              disabled={isEnquiryLoading || (items.length === 0 && !notes)}
              btnBgStyle={btnBg}
              btnTextSTyle={btnTextColor}
              btnHoverStyle={btnHover}
              onClick={handleCreateEnquiry}
              className="btn-border-remove btn-primary-fill
                font-medium w-36 p-2 rounded-lg transition-all duration-200
                shadow-md hover:shadow-lg
                disabled:bg-gray-400 disabled:cursor-not-allowed
                flex items-center justify-center gap-2"
            />
          )}
        </div>
      </div>

      <GuestCheckoutModal
        open={showGuestModal}
        onClose={handleClose}
        resetFields={resetFields}
        authAction={authAction}
        countryCode={countryCode}
        bookingPayload={{
          bizId,
          itemIds: itemsRef.current.map((i) => i.id),
          dateTime: selectedTime,
          notes: notes,
          joinType: 64,
          requiresPayment: requiresPaymentToBook,
        }}
        setSnackbar={setSnackbar}
        onSuccess={(_) => {
          // Close the guest modal explicitly instead of relying on its own internal
          // isOpenOtpDialog state - otherwise its OTP screen can still be mounted
          // underneath (and briefly reappear over) whatever onSuccess shows next,
          // e.g. the payment dialog while it's awaiting the gateway response.
          setShowGuestModal(false);
          if (onSuccess) onSuccess(_);
          resetFields();
        }}
        enquiryPayLoad={{
          bizId: bizId,
          services: enqServices,
          details: notes,
          enquiredOn: toSpringBootDateTime(new Date()),
          enqForTime:
            backendDateStr || (date ? toSpringBootDateTime(date) : ""),
          enqFor: enqForText,
          attnChannel: "B",
          thdStatus: "A",
          interest: 3,
          srcChannel: "BP",
        }}
      />
    </div>
  );
}
