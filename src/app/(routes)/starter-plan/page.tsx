import { Suspense } from "react";
import StarterPlanPage from "./StarterPlanPage";

export default function Page() {
  return (
    <Suspense fallback={<div />}>
      <StarterPlanPage />
    </Suspense>
  );
}
