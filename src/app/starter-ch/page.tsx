import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={<div />}>
      <div className="min-h-screen flex items-center justify-center bg-white px-4">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            🚧 Under Development
          </h1>
          <p className="text-gray-500 text-base">
            This page is currently being built.
          </p>
        </div>
      </div>
    </Suspense>
  );
}
