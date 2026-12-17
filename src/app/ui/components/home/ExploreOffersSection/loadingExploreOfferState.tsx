export default function LoadingExploreOfferState() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="relative w-full mx-auto rounded-xl shadow-lg overflow-hidden bg-white animate-pulse">
          {/* Top Image Section */}
          <div className="relative w-full h-64 md:h-56 bg-gray-300 shimmer-effect">
            {/* Status Badge */}
            <div className="absolute top-4 left-4 flex space-x-2">
              <div className="w-16 h-6 shimmer-color rounded-md" />
            </div>

            {/* Image Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>

          {/* Info Section */}
          <div className="px-5 bg-white">
            {/* Category / Actions (if showAdditionalInfo = true) */}
            <div className="px-2 py-3 bg-white border-t border-gray-100 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full shimmer-color" />
                <div className="w-28 h-4 shimmer-color rounded" />
              </div>

              <div className="flex items-center gap-3">
                <div className="w-6 h-6 shimmer-color rounded-full" />
                <div className="w-6 h-6 shimmer-color rounded-full" />
              </div>
            </div>

            {/* Biz Logo + Name + Location */}
            <div className="row-vCenter-hBetween mt-3 pb-2 space-x-4">
              {/* Logo */}
              <div className="w-12 h-12 rounded-full shimmer-color" />

              <div className="flex-1 flex flex-col items-end">
                <div className="h-4 w-32 shimmer-color rounded mb-2" />
                <div className="h-3 w-40 shimmer-color rounded" />
              </div>
            </div>
          </div>

          {/* Price Section */}
          <div className="px-4 py-3 bg-white border-t border-gray-100">
            <div className="flex justify-between items-center">
              {/* Price Left */}
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 shimmer-color rounded-full" />
                <div className="w-10 h-4 shimmer-color rounded" />
                <div className="w-10 h-4 shimmer-color rounded" />
              </div>

              {/* Button */}
              <div className="w-20 h-8 shimmer-color rounded-md" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
