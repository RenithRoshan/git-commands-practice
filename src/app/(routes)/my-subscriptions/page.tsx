import { Suspense } from "react"; 
import MySubscriptionPage from "./mySubScriptionPage";

export default function Page() {
  return (
    <Suspense fallback={<div />}>
      <MySubscriptionPage />
    </Suspense>
  );
}
