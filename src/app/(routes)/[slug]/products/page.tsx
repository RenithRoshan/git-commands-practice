import { getCachedBizProfile } from "@/lib/services/BizDataService";
import { ViewAllProducts } from "./ViewAllProducts";

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const bizData = await getCachedBizProfile(slug);

  return (
    <ViewAllProducts
      bizData={bizData}
      colorScheme={bizData.business.profile.colorScheme}
    />
  );
}
