import { getCachedBizProfile } from "@/lib/services/BizDataService";
import MyAnalyticsClientV1 from "./AnalyticsClientV1";

export default async function AnalyticsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const bizData = await getCachedBizProfile(slug);

  return <MyAnalyticsClientV1 bizData={bizData} />;
}