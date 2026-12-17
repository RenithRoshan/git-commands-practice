import { BranchCardV2 } from "@/app/ui/components/BranchCard/BranchCardV2";
import { CarouselSlide } from "@/app/ui/components/CarouselSlide";
import { BizInfo, BranchProps } from "@/types/BizInfo";
import {
  CustomLeftArrow,
  CustomRightArrow,
} from "../../shared/CarouselCustomArrows";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { headers } from "next/headers";
import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";

export const BranchesV2 = async ({ bizData }: { bizData: BizInfo }) => {
  const branches = bizData.branches ?? [];

  if (branches.length === 0) return null;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;

  const businessName = bizData.name || bizData.ogTitle || "Business";

  const headersList = await headers();
  const host = headersList.get("host") ?? "";
  const proto = headersList.get("x-forwarded-proto") ?? "https";
  const pathname = headersList.get("x-invoke-path") ?? "";
  const pageUrl = host ? `${proto}://${host}${pathname}` : "";

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    ...(pageUrl && { "@id": pageUrl }),
    name: businessName,
    branchOf: {
      "@type": "LocalBusiness",
      name: businessName,
    },
    subOrganization: branches.map((branch: BranchProps) => ({
      "@type": "LocalBusiness",
      name: branch.name || branch.branchName || "Branch",
      address: {
        "@type": "PostalAddress",
        streetAddress: branch.addr_area || bizData.business.streetAddress || "",
        addressLocality: branch.addr_city || city,
        addressRegion: bizData.business.state,
        postalCode: branch.addr_pinCode || "",
        addressCountry: bizData.business.addressCountry,
      },
      ...(branch.latitude &&
        branch.longitude && {
          geo: {
            "@type": "GeoCoordinates",
            latitude: branch.latitude,
            longitude: branch.longitude,
          },
        }),
      telephone: bizData.phone || "",
    })),
  };

  return (
    <>
      <ProfileSectionCard
        id="our-branch"
        primaryTitle="OUR BRANCHES"
        secondaryTitle={`Branches of ${businessName} in ${city}`}
        aria-labelledby="branches-heading"
      >
        {" "}
        <article
          className="gd-carousel-wrapper"
          aria-label="Business branches carousel"
        >
          <CarouselSlide
            infinite={false}
            showDots={false}
            showArrows={branches.length > 1}
            customLeftArrow={<CustomLeftArrow />}
            customRightArrow={<CustomRightArrow />}
            autoPlay={false}
            centerModes={false}
            className="p-0 mr-0"
            desktopItems={3}
            itemClassName="pr-2"
          >
            {branches.map((branch: BranchProps, index: number) => {
              // const updatedBranch = {
              //   ...branch,
              //   distance: (index + 1) * 0.4,
              // };

              return (
                <BranchCardV2
                  key={branch.bizId ?? `${branch.name}-${branch.addr_city}`}
                  branch={branch}
                  logo={branch.logo}
                  name={`${branch.branchName ? `${branch.branchName} - ` : ""}${branch.name}`}
                  landmark={branch.landmark}
                  colorScheme={bizData?.business.profile.colorScheme}
                  bizData={bizData}
                />
              );
            })}
          </CarouselSlide>
        </article>{" "}
      </ProfileSectionCard>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </>
  );
};
