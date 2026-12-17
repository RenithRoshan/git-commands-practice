"use client";
import { BizInfo, BranchProps, ColorScheme } from "@/types/BizInfo";
import { RatingCard } from "../ratingComponents/RatingCard";
import { ImgContainer } from "../ImgContainer";
import { UserActionCode } from "@/types/UserAction";
import { BranchNavigateArrow } from "./BranchNavigateArrow";
import { BranchAddress, storeUserAction } from "@/lib/utils/utils";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { DistanceIcon } from "../icons/Icons";

export const BranchCardV2 = ({
  branch,
  logo,
  name,
  landmark,
  colorScheme,
  bizData,
}: {
  branch: BranchProps;
  logo: any;
  name: string;
  landmark: string;
  colorScheme: ColorScheme;
  bizData: BizInfo;
}) => {
  const address: string = BranchAddress(branch.addr_area, branch.addr_city);
  const nameFirstLetter: string =
    name.length > 0 ? name.substring(0, 2).toUpperCase() : "-";

  const router = useRouter();
  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;

  return (
    <article
      className="flex h-[130px] w-auto pr-2 border-[0.9px] bg-clip-border default-radius justify-normal items-center relative"
      style={{
        backgroundColor: `${colorScheme.cardBg}`,
      }}
      role="article"
      aria-labelledby={`branch-title-${branch.slug || name}`}
      itemScope
      itemType="https://schema.org/LocalBusiness"
    >
      <ImgContainer
        className="h-full overflow-hidden rounded-l-xl w-[220px]"
        imgClassName="h-full w-full object-cover"
        src={logo}
        alt={`${name} branch logo – ${branch.branchName || "branch"} in ${city}`}
        color={`${colorScheme.onPrimaryBg}`}
        borderColor={colorScheme.primaryLight}
        backgroundColor={colorScheme.primaryBg}
        placeHolderStr={nameFirstLetter}
      />

      <div className="flex flex-col w-full h-full py-1.5 gap-3 pl-2">
          <div className="flex flex-col items-start">
            <h3
              id={`branch-title-${branch.slug || name}`}
              className="branch-card-header"
              style={{
                color: `${colorScheme.onCard}`,
              }}
              itemProp="name"
            >
              {name}
            </h3>
            <p
              className="branch-card-sub-header"
              style={{
                color: `${colorScheme.onCard}`,
              }}
              itemProp="address"
            >
              {landmark}
            </p>
          </div>
          <div className="flex flex-row w-full justify-between items-center">
            <RatingCard rating={branch.rating} colorScheme={colorScheme} />

            {typeof branch.distance === "number" && branch.distance > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <DistanceIcon iconColor="" size="24px" />
                <p className="text-sm font-semibold text-black">
                  {`${branch.distance.toFixed(branch.distance < 10 ? 1 : 0)} km`}
                </p>
              </div>
            )}
          </div>
          <Link
            href={`/${branch.slug}`}
            onClick={() =>
              storeUserAction(bizData.bizId, UserActionCode.BRANCH_CC)
            }
            className="mr-1 self-end"
            aria-label={`View full profile of ${name} branch in ${city}`}
          >
            <BranchNavigateArrow colorScheme={colorScheme} />
          </Link>

        <meta
          itemProp="url"
          content={`${typeof window !== "undefined" ? window.location.origin : ""}/${branch.slug}`}
        />
        <div
          itemProp="address"
          itemScope
          itemType="https://schema.org/PostalAddress"
        >
          <meta itemProp="streetAddress" content={branch.addr_area || ""} />
          <meta itemProp="addressLocality" content={branch.addr_city || city} />
          <meta itemProp="addressRegion" content="Tamil Nadu" />
          <meta itemProp="addressCountry" content="IN" />
        </div>
        {/* {branch.phone && <meta itemProp="telephone" content={branch.phone} />} */}
      </div>
    </article>
  );
};
