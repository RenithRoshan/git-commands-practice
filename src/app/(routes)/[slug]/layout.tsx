import { getCachedBizProfile } from "@/lib/services/BizDataService";
import ClientAuthSection from "./ClientAuthSection";
import {
  BizInfo,
  OpeningHoursProps,
  ReviewProps,
  ServiceGroupProps,
  ServiceProps,
} from "@/types/BizInfo";
import { getBaseUrl } from "@/lib/utils/utils";
import { MasterQStatus } from "@/enums/MasterBizStatus";
import { BizMediaProps } from "@/types/BizMediaProps";
import { DEFAULT_LOCATION } from "@/lib/constants/default_loc";
import { getCountryByCurrencySymbol } from "@/lib/data/countries";
import SchemaInjector from "./SchemaInjector";
import { generateBusinessJSONLD } from "@/lib/utils/schema";

export default async function BizProfileLayout({
  params,
  children,
}: {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
}) {
  const { slug } = await params;
  
  let bizData: BizInfo | null = null;
  try {
    bizData = await getCachedBizProfile(slug);
  } catch (err) {
    console.warn(`[Layout Bypass] Skipping business fetch for slug: ${slug}`);
  }


  if (!bizData) {
    // If a business is not found, it might be a nested SEO landing route like /[city]/[category]
    // Return the children so nested pages can handle their own rendering and 404s natively.
    return <>{children}</>;
  }

  const isIndexable = bizData.status === MasterQStatus.Open || bizData.status === MasterQStatus.Active;
  
  let schemaHtml = { __html: "" };
  try {
    const jsonLd = generateBusinessJSONLD(bizData);
    schemaHtml = { __html: JSON.stringify(jsonLd) };
  } catch (err) {
    console.error(`[Schema Error] Failed to generate JSON-LD for ${slug}:`, err);
  }

  return (
    <>
      <SchemaInjector schemaHtml={schemaHtml} />

      <main className="min-h-[calc(100vh-200px)] flex flex-col">
        {children}
        <ClientAuthSection bizData={bizData} />
      </main>
    </>
  );
}