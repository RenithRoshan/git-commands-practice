import { BizInfo, ServiceGroupProps } from "@/types/BizInfo";
import {
  argbToRgba,
  getCurrentDateTime,
  getLuminanceColor,
  reduceOpacity,
} from "@/lib/utils/helpers";
import { measureApiPerformance } from "@/lib/utils/measureApiPerformance";
import { getDb } from "../mongo";
import { getSessionServer } from "@/lib/auth/server-only";
import { BizMediaProps } from "@/types/BizMediaProps";
import AppColor from "../config/AppColors";
import App from "next/app";
import AppImages from "../config/AppImages";
import { isBeautyParlour } from "@/enums";

export default class ApiService {
  static async getBizProfile(slug: string): Promise<BizInfo> {
    if (!slug) {
      console.error("❌ Invalid slug received in getBizProfile()");
      throw new Error(`Invalid slug parameter. Received: ${slug}`);
    }

    return measureApiPerformance("Get Business Profile API", async () => {
      console.info(`🔍 Fetching business profile for: ${slug}`);

      const db = await getDb();
      const response = await db
        .collection<BizInfo>("bizProfile")
        .findOne({ _id: slug });

      if (!response) {
        console.error(`No record found for business: ${slug}`);
        throw new Error(
          `Unable to fetch profile for "${slug}". The business may not be onboarded or data is missing.`,
        );
      }

      const session = await getSessionServer();
      const suid = session?.suid ?? 0;

      let bizCustomerDocs: any[] = [];
      if (suid) {
        bizCustomerDocs = await db
          .collection("bizCustomer")
          .find({ suid, bizId: response.bizId })
          .toArray();
      }

      const storageBaseUrl = process.env.NEXT_PUBLIC_DIGITALOCEAN_BASE_URL;

      response.liked = bizCustomerDocs.some((doc) => !!doc.liked);

      if (response.business.image.length <= 0) {
        response.business.image = `${storageBaseUrl}/default/Logo.png`;
      }

      if (response.banner.images.length === 0) {
        const bannerImage =
          storageBaseUrl +
          `/banners/${response.business.bizType.toLowerCase().replaceAll(" ", "_")}.jpg`;

        const bannerObj: BizMediaProps = {
          url: bannerImage,
          thumbnail: bannerImage,
          preview: bannerImage,
          alt: "",
          tags: [],
          blurredDataUrl: "",
          updatedOn: "",
        };

        response.banner.images.push(bannerObj);
      }

      if (
        isBeautyParlour(response?.business?.bizType) &&
        (!response?.gallery?.images?.length) &&
        (!response?.gallery?.reels?.length)
      ) {
        // Ensure structure exists
        response.gallery = response.gallery || {};
        response.gallery.images = response.gallery.images || [];
        response.gallery.reels = response.gallery.reels || [];

        // Default reels
        const reels = ["Reel1.mp4", "Reel2.mp4"].map((file) => ({
          url: `${storageBaseUrl}/default/${file}`,
          thumbnail: "",
          preview: "",
          alt: "",
          tags: [],
          blurredDataUrl: "",
          updatedOn: "",
        }));

        // Default images
        const images = ["Gallery1.png", "Gallery2.png", "Gallery3.png"].map((file) => ({
          url: `${storageBaseUrl}/default/${file}`,
          thumbnail: `${storageBaseUrl}/default/${file}`,
          preview: "",
          alt: "",
          tags: [],
          blurredDataUrl: "",
          updatedOn: "",
        }));

        response.gallery.reels.push(...reels);
        response.gallery.images.push(...images);
      }

      response.itemGroups = response.itemGroups ?? [];
      const { business, itemGroups, comboOffers = [] } = response;
      const { profile } = business;
      const { colorScheme } = profile;

      const allServices = itemGroups.flatMap((group) => group.items);

      if (comboOffers.length > 0) {
        itemGroups.unshift({
          name: "Combos",
          items: comboOffers,
          description: "",
          priceRange: "",
          image: AppImages.combo,
          alt: "",
        });
      }

      if (itemGroups.length > 1)
        itemGroups.unshift({
          name: "All",
          items: allServices,
          description: "",
          priceRange: "",
          image: response.business.image,
          alt: "",
        });

      if (colorScheme) {
        // Convert ARGB → RGBA safely
        Object.keys(colorScheme).forEach((key) => {
          const value = (colorScheme as any)[key];
          if (typeof value === "string") {
            if (value.startsWith("#")) {
              colorScheme[key] = argbToRgba(value);
            } else if (/^[0-9A-Fa-f]{8}$/.test(value)) {
              // Missing # but valid ARGB
              colorScheme[key] = argbToRgba("#" + value);
            }
          }
        });

        // 🔹 primary fallback chain (old → new → default)
        const primary =
          colorScheme.primary || colorScheme.primaryColor || AppColor.primary;

        colorScheme.primary = primary;
        colorScheme.primaryLight ??= reduceOpacity(primary, 0.7);
        colorScheme.onPrimary ??= AppColor.blackLight;

        // 🔹 required defaults (never undefined)
        colorScheme.background ??= AppColor.white;
        colorScheme.onBackground ??= AppColor.black;

        colorScheme.cardBg ??= AppColor.white;
        colorScheme.onCard ??= AppColor.black;

        // 🔹 opacity ladder (safe now)
        colorScheme.primaryBg ??= reduceOpacity(primary, 0.15);
        colorScheme.primaryBgLight ??= reduceOpacity(primary, 0.07);
        colorScheme.primaryBgVeryLight ??= reduceOpacity(primary, 0.05);
        colorScheme.primaryBgLightest ??= reduceOpacity(primary, 0.015);
        colorScheme.onPrimaryBg ??= AppColor.blackLight;

        colorScheme.primaryMidTone ??= reduceOpacity(primary, 0.47);
        colorScheme.onPrimaryMidTone ??= AppColor.black;

        colorScheme.bizFontColor ??= AppColor.white;

        // 🔹 luminance text (after primaryLight exists)
        colorScheme.luminanceText ??= getLuminanceColor(
          colorScheme.primaryLight,
        );
      }

      console.info(`Processed color scheme for: ${slug}`);
      console.info(`Total service groups: ${itemGroups.length}`);

      return response;
    });
  }
}
