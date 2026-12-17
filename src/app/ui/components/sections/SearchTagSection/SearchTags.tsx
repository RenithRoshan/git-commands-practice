import ProfileSectionCard from "@/app/(routes)/[slug]/ProfileSectionCard";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { BizInfo } from "@/types/BizInfo";
import Link from "next/link";

export default function SearchTags({
  id,
  bizData,
}: {
  id: string;
  bizData: BizInfo;
}) {
  const tags = buildSearchTags(bizData);
  const hasTags = tags.length > 0;

  const textColor = `${bizData.business.profile.colorScheme.onPrimaryBg}`;
  const backgroundColor = `${bizData.business.profile.colorScheme.primaryBgVeryLight}`;

  const city =
    bizData.business.city ||
    bizData.business.addressLocality ||
    DEFAULT_LOCATION.city;
  const businessName = bizData.name || bizData.ogTitle || "Business";

  if (!hasTags) return null;

  return (
    <>
      <ProfileSectionCard
        id={id}
        aria-labelledby="search-tags-heading"
        primaryTitle="Tags"
        secondaryTitle={`Popular Search Terms for ${businessName} in ${city}`}
      >
        {" "}
        <ul
          className="px-2 flex flex-wrap gap-2"
          role="list"
          aria-label="Search keywords and tags related to this business"
        >
          {tags.map((tag, index) => (
            <li
              key={index}
              className="px-3 py-1.5 rounded-[8px] tracking-wide"
              style={{ backgroundColor }}
            >
              <Link
                href={`/search?q=${encodeURIComponent(tag)}`}
                className="text-link text-sm md:text-base hover:underline"
                style={{ color: textColor }}
                aria-label={`Search for businesses offering ${tag} in ${city}`}
                prefetch={false}
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      </ProfileSectionCard>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "@id": typeof window !== "undefined" ? window.location.href : "",
            name: businessName,
            keywords: tags.join(", "),
          }),
        }}
      />
    </>
  );
}

function buildSearchTags(bizData: any) {
  if (!bizData?.business) return [];

  const baseTags = bizData.business.bizSearchTags ?? [];
  const specialityTags = bizData.business.specialityTags ?? [];

  const addressLocality = bizData.business.addressLocality;
  const city = bizData.business.city;

  const generatedTags: string[] = [];

  specialityTags.forEach((tag: string) => {
    if (addressLocality) generatedTags.push(`${tag} in ${addressLocality}`);
    if (city) generatedTags.push(`${tag} in ${city}`);
  });

  return [...new Set([...generatedTags, ...baseTags])];
}
