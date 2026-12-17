"use client";

import { useState } from "react";
import BookingForm from "../components/BookingForm";
import BookingConfirmationDialog from "../components/BookingConfirmationDialog";
import { BookingConfirmation, isPaymentDue } from "@/types/ApptSlotsDto";
import { useRouter } from "next/navigation";
import { BizInfo } from "@/types/BizInfo";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { useSearchParams } from "next/navigation";
import { savePendingBookingConfirmation } from "@/lib/utils/pendingBookingConfirmation";

export default function CartPageClient({
  bizData,
  countryCode,
}: {
  bizData: BizInfo;
  countryCode: string;
}) {
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null,
  );
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "info";
  }>({ open: false, message: "", severity: "error" });

  const router = useRouter();

  const handleBack = () => {
    router.back();

    setTimeout(() => {
      const el = document.getElementById("services");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const searchParams = useSearchParams();
  const campIdParam = searchParams.get("campId");
  const canEnqBkParam = searchParams.get("canEnqBk") ?? undefined;
  const campId = campIdParam ? Number(campIdParam) : undefined;
  const colorScheme = bizData.business.profile.colorScheme;
  const bgColor = colorScheme.primaryBgLightest;

  const enqSpecific = canEnqBkParam ? undefined : false;

  return (
    <>
      <div className="fixed top-0 left-0 w-full z-50">
        <BizNavBar bizData={bizData} initialSticky />
      </div>
      <section className="book-enq-screen flex flex-col items-center overflow-y-auto mx-3"
      style={{backgroundColor: bgColor}}
      >
        <BookingForm
          enqSpecific={enqSpecific}
          bizId={bizData.bizId}
          countryCode={countryCode}
          onSuccess={(summary) => {
            if (isPaymentDue(summary) && summary.billHash) {
              // The payment page opens the gateway checkout itself (embedded for Cashfree,
              // QR for HitPay/NETS), so the booking flow just hands off the bill - along
              // with the confirmation details, which it can't look up from a bill id alone.
              savePendingBookingConfirmation(summary.billHash, {
                booking: summary,
                slugName: bizData.slugName,
                colorScheme,
              });
              router.push(`/booking/payment/${summary.billHash}`);
            } else {
              setConfirmation(summary);
            }
          }}
          onAddMore={() => handleBack()}
          onClose={() => router.back()}
          campId={campId}
          slugName={bizData.slugName}
          canBook={bizData.allowBooking}
          requiresPayment={bizData.features?.requiresPayment ?? true}
        />

        {confirmation && (
          <BookingConfirmationDialog
            booking={confirmation}
            isOpen={true}
            onClose={() => {
              setConfirmation(null);
              router.back();
            }}
            onVerified={() => setConfirmation(null)}
            colorScheme={colorScheme}
          />
        )}

      </section>
    </>
  );
}
