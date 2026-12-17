"use client";
import { BizInfo } from "@/types/BizInfo";
import BookingForm from "../components/BookingForm";
import { useRouter, useSearchParams } from "next/navigation";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";

export default function EnquiryPageClient({
  bizData,
  countryCode,
}: {
  bizData: BizInfo;
  countryCode: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const askParam = searchParams.get("ask");
  const notes = askParam ? "Would like to enquire on the price of this item" : "";

  const handleBack = () => {
    router.back();

    setTimeout(() => {
      const el = document.getElementById("services");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    }, 100);
  };

  const bgColor = bizData.business.profile.colorScheme.primaryBgLightest;

  return (
    <>
      <div className="fixed top-0 left-0 w-full z-50">
        <BizNavBar bizData={bizData} initialSticky />
      </div>
      <section className="book-enq-screen flex flex-col items-center overflow-y-auto mx-3"
      style={{backgroundColor: bgColor}}>
        <BookingForm
          enqSpecific={true}
          bizId={bizData.bizId}
          countryCode={countryCode}
          onAddMore={() => handleBack()}
          onClose={() => router.back()}
          slugName={bizData.slugName || bizData.slug}
          askNotes={notes}
        />
      </section>
    </>
  );
}
