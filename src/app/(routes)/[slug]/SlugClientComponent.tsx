"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { storeUserAction } from "@/lib/utils/utils";
import { UserActionCode } from "@/types/UserAction";
import { useCart } from "@/context/cart_context";
import { OfferProps, ServiceProps } from "@/types/BizInfo";
import { dispatchBookingEvent } from "@/lib/utils/bookingEventBus";
import { useAuth } from "@/context/AuthContext";

interface SlugClientComponentProps {
  services: ServiceProps[];
  offers: OfferProps[];
  bizId: number;
  slugName: string;
}

const SlugClientComponent: React.FC<SlugClientComponentProps> = ({
  services,
  offers,
  bizId,
}) => {
  const searchParams = useSearchParams();
  const { addItem, clearCurrentCart, setroiId } = useCart();
  const { setBizId } = useAuth();

  useEffect(() => {
    setBizId(bizId);
  }, [bizId]);

  useEffect(() => {
    storeUserAction(bizId, UserActionCode.VISIT);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);

    const actionParam = url.searchParams.get("a");
    if (actionParam) {
      let code: string;
      switch (actionParam) {
        case UserActionCode.MATCH_VISIT_SIMPLE:
          code = UserActionCode.MATCH_VISIT;
          break;
        case UserActionCode.LINK_VISIT_SIMPLE:
          code = UserActionCode.LINK_VISIT;
          break;
        case "qr":
          code = UserActionCode.QR_VISIT;
          break;
        default:
          code = UserActionCode.VISIT;
      }
      storeUserAction(bizId, code);

      url.searchParams.delete("a");
      window.history.replaceState({}, "", url.toString());
    }

    const campaignBook = searchParams.get("cb");
    const campaignView = searchParams.get("cv");
    console.log("Campaign params:", { campaignBook, campaignView });

    if (campaignView || campaignBook) {
      url.searchParams.delete("cv");
      url.searchParams.delete("cb");
      window.history.replaceState({}, "", url.toString());
      setroiId(undefined);

      if (campaignView) {
        dispatchBookingEvent("open-offer-view-dialog", {
          campId: campaignView,
          slug: url.pathname.split("/")[1],
        });
      } else if (campaignBook) {
        clearCurrentCart();
        dispatchBookingEvent("open-booking-dialog", {
          campId: campaignBook,
          slug: url.pathname.split("/")[1],
          canEnqBk: true,
        });
      }
      return;
    }

    const sidParam = searchParams.get("sid");
    const oIdParam = searchParams.get("oid");
    const roiParam = searchParams.get("roi");
    const enqParam = searchParams.get("enq");
    console.log("Deep link params:", {
      sidParam,
      oIdParam,
      roiParam,
      enqParam,
    });

    if (sidParam || oIdParam || roiParam || enqParam) {
      url.searchParams.delete("sid");
      url.searchParams.delete("oid");
      url.searchParams.delete("roi");
      url.searchParams.delete("enq");
      window.history.replaceState({}, "", url.toString());

      console.log("Handling deep link with params:", {
        sidParam,
        oIdParam,
        roiParam,
        enqParam,
      });

      handleDeepLink(sidParam, oIdParam, roiParam, enqParam);
    }
  }, [searchParams]);

  useEffect(() => {
    let startTime = Date.now();
    let accumulated = 0;
    let isActive = true;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (isActive) {
          accumulated += Date.now() - startTime;
          isActive = false;
        }
      } else {
        startTime = Date.now();
        isActive = true;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    const handleBeforeUnload = () => {
      if (isActive) {
        accumulated += Date.now() - startTime;
      }

      const seconds = Math.floor(accumulated / 1000);

      if (seconds > 0) {
        storeUserAction(bizId, UserActionCode.VISIT_SEC, {
          value: seconds,
        });
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("beforeunload", handleBeforeUnload);

      if (isActive) {
        accumulated += Date.now() - startTime;
      }

      const seconds = Math.floor(accumulated / 1000);

      if (seconds > 0) {
        storeUserAction(bizId, UserActionCode.VISIT_SEC, {
          value: seconds,
        });
      }
    };
  }, []);

  const handleDeepLink = (
    sidParam: string | null,
    oIdParam: string | null,
    roiParam: string | null,
    enqParam: string | null,
  ) => {
    clearCurrentCart();
    setroiId(roiParam ?? undefined);

    if (sidParam) {
      const requestedIds = sidParam.split(",").map(Number).filter(Boolean);
      const matchedServices = services.filter((s) =>
        requestedIds.includes(s.id),
      );
      matchedServices.forEach((service) => {
        addItem({
          id: service.id,
          name: service.name,
          price: service.price,
          duration: service.duration,
        });
      });
    }

    if (oIdParam) {
      const offerId = Number(oIdParam);
      const offer = offers.find((o) => o.id === offerId);
      if (offer) {
        addItem({
          id: offer.itemId,
          name: offer.header,
          price: offer.regularPrice || 0,
          duration: offer.duration || 0,
          isOffer: true,
          offerId: offer.id,
          offerPrice: offer.offerPrice,
          imageUrl: offer.image,
          offerDescription: offer.details,
        });
      }
    }

    if (sidParam || oIdParam) {
      if (enqParam === "open") {
        dispatchBookingEvent("open-enquiry-dialog");
        return;
      }
      dispatchBookingEvent("open-booking-dialog", {
        canEnqBk: false,
      });
    }
  };

  return null;
};

export default SlugClientComponent;
