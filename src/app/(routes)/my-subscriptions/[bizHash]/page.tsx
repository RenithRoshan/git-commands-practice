import { Suspense } from "react";
import MySubscriptionPage from "../mySubScriptionPage";

export default async function Page({
  params,
}: {
  params: Promise<{ bizHash: string }>;
}) {
  const { bizHash } = await params;

  return (
    <Suspense fallback={<div />}>
      <MySubscriptionPage />
    </Suspense>
  );
}
