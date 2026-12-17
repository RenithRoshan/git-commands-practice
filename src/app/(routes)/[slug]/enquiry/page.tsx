import { getCachedBizProfile } from "@/lib/services/BizDataService";
import EnquiryPageClient from "./enquiryPageClient";

export default async function CartPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const bizData = await getCachedBizProfile(slug);

  return <EnquiryPageClient bizData={bizData} countryCode={bizData.business.addressCountry} />;
}