import { getCachedBizProfile } from "@/lib/services/BizDataService";
import OfferPageClient from "./offerPageClient";

export default async function OfferPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const bizData = await getCachedBizProfile(slug);

  return <OfferPageClient bizData={bizData}/>
}
