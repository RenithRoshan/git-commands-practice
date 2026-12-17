import { Suspense } from "react";
import CollectionPage from "./CollectionPage";

export default function Page() {
  return (
    <Suspense fallback={<div />}>
      <CollectionPage />
    </Suspense>
  );
}
