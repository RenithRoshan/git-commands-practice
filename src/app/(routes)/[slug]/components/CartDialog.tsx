"use client";

import { useCart } from "@/context/cart_context";
import BookingForm from "./BookingForm";
import { useState } from "react";
import { Dialog, DialogTitle, DialogContent } from "@mui/material";
import { BookingConfirmation, isPaymentDue } from "@/types/ApptSlotsDto";
import BookingConfirmationDialog from "./BookingConfirmationDialog";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { formatTimeFromSpringBoot } from "@/lib/utils/timeUtils";
import AppColor from "@/lib/config/AppColors";
import { ColorScheme } from "@/types/BizInfo";
import { savePendingBookingConfirmation } from "@/lib/utils/pendingBookingConfirmation";

export default function CartDialog({
  bizId,
  slugName,
  campId,
  countryCode,
  bookingId,
  open,
  onClose,
  enqSpecific,
  reschedSvcDate,
  onRescheduleSuccess,
  colorScheme,
  askNotes,
  canBook = true,
  requiresPayment = true,
}: {
  bizId: number;
  slugName: string;
  campId?: number;
  bookingId?: number;
  countryCode: string;
  open: boolean;
  onClose: () => void;
  enqSpecific?: boolean;
  reschedSvcDate?: string;
  onRescheduleSuccess?: () => void;
  colorScheme?: ColorScheme;
  askNotes?: string;
  canBook?: boolean;
  requiresPayment?: boolean;
}) {
  const { isAuthenticated } = useAuth();
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(
    null,
  );
  const router = useRouter();

  type SelectionChange = {
    date?: string;
    time?: string;
  };

  console.info("Rendering CartDialog with campId:", campId);

  const [selected, setSelected] = useState<SelectionChange>({});
  const { clearCurrentCart } = useCart();

  //formating UTC
  const formatedTime = formatTimeFromSpringBoot({
    countryCode,
    dateTimeStr: selected.time!,
  });

  const onAddMore = () => {
    const itemId = "services";
    sessionStorage.setItem("scrollToSection", itemId);
    onClose();

    const scrollTarget = sessionStorage.getItem("scrollToSection");

    if (scrollTarget) {
      setTimeout(() => {
        const element = document.getElementById(scrollTarget);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        sessionStorage.removeItem("scrollToSection");
      }, 150);
    }
  };

  // const bgColor = colorScheme?.primaryBgLightest ?? AppColor.white;
  const onBgColor = colorScheme?.onPrimaryBg;

  return (
    // <>
    //   {" "}
    //   <Dialog
    //     open={open}
    //     onClose={ () => onClose() }
    //     maxWidth={`${enqSpecific ? "md" : "xl"}`}
    //     fullWidth
    //     PaperProps={{
    //       className: "rounded-2xl",
    //     }}
    //   >
    //     <AnimatePresence>
    //       <motion.div
    //         initial={{ opacity: 0, scale: 0.9 }}
    //         animate={{ opacity: 1, scale: 1 }}
    //         exit={{ opacity: 0, scale: 0.9 }}
    //         transition={{ duration: 0.3 }}
    //       >
    //         <DialogContent className="!max-w-none w-full bg-gradient-to-b" style={{backgroundColor: bgColor}}>
    //           <div className="flex flex-row justify-between">
    //             <h3 className="text-2xl font-semibold mb-4 text-[#212529]">
    //               {`${enqSpecific ? "Send Enquiry" : "Book Appointment"}`}
    //             </h3>
    //             {selected.date && selected.time && (
    //               <div className="flex items-center gap-2 text-xl font-semibold mb-4">
    //                 <h6 className="text-[#212529]">{`${selected.date},`}</h6>
    //                 <h6 className="text-[#212529]">{formatedTime}</h6>
    //               </div>
    //             )}
    //           </div>

    //           <BookingForm
    //             bizId={bizId}
    //             countryCode={countryCode}
    //             bookingId={bookingId}
    //             reschedSvcDate={reschedSvcDate}
    //             onSuccess={(summary) => {
    //               if (reschedSvcDate && onRescheduleSuccess) {
    //                 onRescheduleSuccess();
    //               }
    //               console.log("BookingForm onSuccess called with summary:", summary);
    //               setConfirmation(summary);
    //             }}
    //             onAddMore={() => onAddMore()}
    //             onClose={() => onClose()}
    //             onSelectionChange={(date: string, time: string) => {
    //               setSelected({ date, time });
    //             }}
    //             enqSpecific={enqSpecific}
    //             campId={campId}
    //             slugName={slugName}
    //             askNotes={askNotes}
    //              canBook={canBook}
    //           />
    //         </DialogContent>
    //       </motion.div>
    //     </AnimatePresence>
    //   </Dialog>
    //   {confirmation && isAuthenticated && (
    //     <BookingConfirmationDialog
    //       booking={confirmation}
    //       isOpen={true}
    //       onClose={() => {
    //         setConfirmation(null);
    //         onClose();
    //       }}
    //       onVerified={() => {
    //         setConfirmation(null);
    //         onClose();
    //       }}
    //     />
    //   )}
    // </>

    <>
      <Dialog
        open={open}
        onClose={() => onClose()}
        maxWidth={enqSpecific ? "md" : "xl"}
        fullWidth
        slotProps={{
          paper: {
            className: "p-[18px]",
            style: {
              backgroundColor: "#ffffff",
              backgroundImage: `linear-gradient(${colorScheme?.primaryBgLight}, ${colorScheme?.primaryBgLight})`,
              borderRadius: "16px",
              display: "flex",
              flexDirection: "column",
              maxHeight: "92dvh", // ← clamps entire dialog to viewport
              overflow: "hidden",
            },
          },
        }}
      >
        <AnimatePresence mode="wait">
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 10 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="w-full"
              style={{
                // ← motion.div MUST participate in flex chain
                display: "flex",
                flexDirection: "column",
                flex: "1 1 auto",
                minHeight: 0,
                overflow: "hidden",
                width: "100%",
              }}
            >
              <DialogTitle
                sx={{ flexShrink: 0 }}
                style={{
                  color: onBgColor,
                }}
              >
                <div className="flex flex-row items-start justify-between pb-2">
                  <h3
                    className={`text-2xl font-semibold  ${!onBgColor ? "text-primary" : ""}`}
                  >
                    {enqSpecific ? "Send Enquiry" : "Book Appointment"}
                  </h3>

                  {selected.date && selected.time && (
                    <div className="flex items-center gap-2 text-xl font-semibold">
                      <span className={`${!onBgColor ? "text-primary" : ""}`}>
                        {selected.date},
                      </span>
                      <span className={`${!onBgColor ? "text-primary" : ""}`}>
                        {formatedTime}
                      </span>
                    </div>
                  )}
                </div>
              </DialogTitle>

              <DialogContent
                dividers={false}
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  flex: "1 1 auto",
                  minHeight: 0, // ← allows shrinking below content height
                  overflow: "hidden", // ← NO scroll here; scroll lives inside cards
                  // padding: "8px 0",
                  // background: bgColor
                  //   ? `linear-gradient(to bottom, ${bgColor}, ...)`
                  //   : undefined,
                  maxWidth: "none",
                  width: "100%",
                }}
              >
                <BookingForm
                  bizId={bizId}
                  countryCode={countryCode}
                  bookingId={bookingId}
                  reschedSvcDate={reschedSvcDate}
                  onSuccess={(summary) => {
                    if (reschedSvcDate && onRescheduleSuccess) {
                      onRescheduleSuccess();
                    }
                    console.log(
                      "BookingForm onSuccess called with summary:",
                      summary,
                    );
                    if (isPaymentDue(summary) && summary.billHash) {
                      // Close the cart first, then hand off to the payment page, which opens
                      // the gateway checkout itself (embedded for Cashfree, QR otherwise).
                      // The confirmation details go with it - the payment page can't look
                      // them up from a bill id alone.
                      savePendingBookingConfirmation(summary.billHash, {
                        booking: summary,
                        slugName,
                        colorScheme,
                      });
                      onClose();
                      router.push(`/booking/payment/${summary.billHash}`);
                    } else {
                      setConfirmation(summary);
                    }
                  }}
                  onAddMore={() => onAddMore()}
                  onClose={() => onClose()}
                  onSelectionChange={(date: string, time: string) => {
                    setSelected({ date, time });
                  }}
                  enqSpecific={enqSpecific}
                  campId={campId}
                  slugName={slugName}
                  askNotes={askNotes}
                  canBook={canBook}
                  colorScheme={colorScheme}
                  requiresPayment={requiresPayment}
                />
              </DialogContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Dialog>

      {confirmation && isAuthenticated && (
        <BookingConfirmationDialog
          booking={confirmation}
          isOpen={true}
          onClose={() => {
            setConfirmation(null);
            onClose();
          }}
          onVerified={() => {
            setConfirmation(null);
            onClose();
          }}
          colorScheme={colorScheme}
        />
      )}

    </>
  );
}
