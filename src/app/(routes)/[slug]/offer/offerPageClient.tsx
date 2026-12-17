"use client";

import { useSearchParams } from "next/navigation";
import OfferContent from "@/app/ui/components/OfferContent";
import AppColor from "@/lib/config/AppColors";

export default function OfferPageClient({ bizData }) {
  const searchParams = useSearchParams();
  const campId = Number(searchParams.get("id"));

  console.info("Fetched CampID:", campId);
  return (
    <div
      className="min-h-[70vh] p-4 mt-16 bg-blue-50"
      // style={{
      //   backgroundColor:
      //     bizData.business.profile.colorScheme?.primaryLight ??
      //     AppColor.primaryLightest,
      // }}
    >
      <OfferContent bizData={bizData} slug={bizData.slug} campId={campId} />
    </div>
  );
}
