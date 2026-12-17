import React from "react";
import { BizInfo } from "@/types/BizInfo";
import { cache } from "react";
import AppColor from "@/lib/config/AppColors";
import { getCurrentDateTime } from "@/lib/utils/helpers";
import { BackButton } from "@/app/ui/components/sections/GallerySection/BackButton";
import ApiService from "@/lib/services/ApiService";
import { BizNavBar } from "@/app/ui/components/sections/BizNavBarSection/BizNavBar";
import { BizImagesClient } from "./BizImagesClient";
import { BizMediaProps } from "@/types/BizMediaProps";

async function fetchData(slug: string): Promise<BizInfo> {
  console.log(
    `Images -${getCurrentDateTime()}- GET: /web/v2/queue/${slug} -> [slug] = ${slug}`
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

const BizProfileImage = async ({
  params,
}: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await params;

  try {
    const bizData: BizInfo = await getData(slug);
    const images: BizMediaProps[] = bizData.gallery.images;
    const bgColor = bizData.business.profile.colorScheme.primaryBgLightest;
    const title = "Images";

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
            <BizImagesClient images={images} bizData={bizData} />
          </main>
        </div>
      </>
    );
  } catch (error) {
    return (
      <div className="text-center py-4">
        <p>Failed to load business images. Please try again later.</p>
      </div>
    );
  }
};

export default BizProfileImage;
