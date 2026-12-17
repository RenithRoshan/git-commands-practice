"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { onBookingEvent } from "@/lib/utils/bookingEventBus";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import CartDialog from "./CartDialog";
import OfferViewDialog from "@/app/ui/components/OfferViewDialog";
import { BizInfo, OfferProps } from "@/types/BizInfo";
import { useCart } from "@/context/cart_context";
import { breakpoints, useMediaQuery } from "@/lib/hooks/useMediaQuery";

interface BookingEventControllerProps {
  bizData: BizInfo;
}

export default function BookingEventController({
  bizData,
}: BookingEventControllerProps) {
  const router = useRouter();

  const [cartOpen, setCartOpen] = useState(false);
  const [enqSpecific, setEnqSpecific] = useState< boolean | undefined>(false);
  const [campId, setCampId] = useState<number | undefined>(undefined);

  const [offerOpen, setOfferOpen] = useState(false);
  const [offerSlug, setOfferSlug] = useState("");
  const [offerCampId, setOfferCampId] = useState<number | null>(null);

  const { activeBizSlug, setActiveBizSlug } = useCart();

  useEffect(() => {
    setActiveBizSlug(bizData.slugName || bizData.slug);
  }, [setActiveBizSlug]);

  useEffect(() => {
    console.log("activeBizSlug updated →", activeBizSlug);
  }, [activeBizSlug]);

  useEffect(() => {
    const unsubscribe = onBookingEvent((payload) => {
      const isCurrentlyMobile = window.innerWidth <= 576;


      if (payload.event === "open-booking-dialog") {
        storeUserAction(bizData.bizId, UserActionCode.BOOKING_INIT);

        const nextCampId =
          payload.data?.campId !== undefined
            ? Number(payload.data.campId)
            : undefined;

         const canEnqBkParam = payload.data.canEnqBk; 

        setCampId(nextCampId);
        console.log("Opening cart dialog from event bus", { nextCampId });

        console.info("isCurrentlyMobile:", isCurrentlyMobile);

        if (isCurrentlyMobile) {
          const params = new URLSearchParams();

          if (nextCampId !== undefined && nextCampId !== null) {
            params.set("campId", String(nextCampId));
          }

          if (canEnqBkParam) {
            params.set("canEnqBk", "true");
          }

          const query = params.toString();

          router.push(`/${bizData.slug}/cart${query ? `?${query}` : ""}`);
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          setEnqSpecific(canEnqBkParam ? undefined : false);
          setCartOpen(true);
        }
      }

      if (payload.event === "open-offer-view-dialog") {
        const offerCampId = Number(payload.data.campId);
        const offer = bizData.offers.find((o) => o.id === payload.data.offerId);

        if (isCurrentlyMobile) {
          router.push(`/${bizData.slug}/offer?id=${offerCampId}`);
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          setOfferCampId(offerCampId);
          setOfferSlug(payload.data.slug || "");
          setOfferOpen(true);
        }
      }

      if (payload.event === "open-enquiry-dialog") {
        storeUserAction(bizData.bizId, UserActionCode.ENQ_INIT);

        if (isCurrentlyMobile) {
          router.push(`/${bizData.slug}/enquiry`);
          window.scrollTo({ top: 0, behavior: "instant" });
        } else {
          setEnqSpecific(true);
          setCartOpen(true);
        }
      }
    });

    return unsubscribe;
  }, [ router, bizData.slug]);

  return (
    <>
     { cartOpen && <CartDialog
        bizId={bizData.bizId}
        countryCode={bizData.business.addressCountry}
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        enqSpecific={enqSpecific}
        campId={campId}
        slugName={bizData.slugName || bizData.slug}
        colorScheme={bizData.business.profile.colorScheme}
        canBook={bizData.allowBooking}
        requiresPayment={bizData.features?.requiresPayment ?? true}
      />}

      {offerCampId && (
        <OfferViewDialog
          bizData={bizData}
          isOpen={offerOpen}
          onClose={() => setOfferOpen(false)}
          slug={offerSlug}
          campId={offerCampId}
        />
      )}
    </>
  );
}
