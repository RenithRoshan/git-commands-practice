import React from "react";
import { BizInfo } from "@/types/BizInfo";
import { cache } from "react";
import AppColor from "@/lib/config/AppColors";
import { getCurrentDateTime } from "@/lib/utils/helpers";
import { BackButton } from "@/app/ui/components/sections/GallerySection/BackButton";
import ApiService from "@/lib/services/ApiService";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { BizReelsClient } from "./BizReelsClient";
import { BizMediaProps } from "@/types/BizMediaProps";

async function fetchData(slug: string): Promise<BizInfo> {
  console.log(
    `Reels -${getCurrentDateTime()}- GET: /web/v2/queue/${slug} -> [slug] = ${slug}`,
  );

  try {
    const bizData: BizInfo = await ApiService.getBizProfile(slug);
    return bizData;
  } catch (error) {
    console.error("Failed to fetch business profile data", error);
    throw new Error("Failed to fetch business data");
  }
}

const getData = cache(fetchData);

const BizProfileReels = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  try {
    const { slug } = await params;
    const bizData: BizInfo = await getData(slug);
    const bgColor = bizData.business.profile.colorScheme.primaryBgLightest;
    const reels: BizMediaProps[] = bizData.gallery.reels;
    const title = "Reels";

    return (
      <>
        <div className="fixed  w-full z-50">
          <div className="w-full">
            <BizNavBar bizData={bizData} initialSticky={true} />
          </div>
        </div>

        {/* Main content */}
        <div className="flex flex-col gap-4 md:gap-8">
          <BackButton className="text-black" />
          <main style={{ backgroundColor: bgColor }}>
            <BizReelsClient reels={reels} bizId={bizData.bizId} />
          </main>
        </div>
      </>
    );
  } catch (error) {
    return (
      <div className="text-center py-4">
        <p>Failed to load business Reels. Please try again later.</p>
      </div>
    );
  }
};

export default BizProfileReels;
