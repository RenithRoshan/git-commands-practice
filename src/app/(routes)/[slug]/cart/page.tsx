import { getCachedBizProfile } from "@/lib/services/BizDataService";
import CartPageClient from "./cartPageClient";

export default async function CartPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const bizData = await getCachedBizProfile(slug);

  return <CartPageClient bizData={bizData} countryCode={bizData.business.addressCountry} />;
}