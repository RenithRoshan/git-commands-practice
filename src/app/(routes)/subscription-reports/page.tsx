import { Suspense } from "react";
import CollectionReportsPage from "./SubscriptionReportsPage";

export default function Page() {
  return (
    <Suspense fallback={<div />}>
      <CollectionReportsPage />
    </Suspense>
  );
}
