// Skeleton Card
export const ProductCardSkeleton = ({ itemCount }: { itemCount: number }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2 mb-8">
      {Array.from({ length: itemCount }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col overflow-hidden rounded-lg border border-gray-200 shadow-md bg-white animate-pulse"
        >
          {/* Header Image Skeleton */}
          <div className="p-3">
            <div className="w-full h-48 bg-gray-200 rounded-md" />
          </div>

          <div className="flex flex-col gap-4 items-center justify-center pb-3">
            {/* Name */}
            <div className="flex items-center gap-2">
              <div className="h-4 w-24 rounded bg-gray-200" />
            </div>

            {/* Price */}
            <div className="h-4 w-20 rounded bg-gray-200" />

            {/* Button */}
            <div className="h-8 w-36 rounded-lg bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
};
