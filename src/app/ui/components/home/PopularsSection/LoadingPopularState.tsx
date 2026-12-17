


export default function LoadingPopularState() {
  return (
    <div className="grid grid-cols-1 sm:grid-col-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="relative w-full h-[320px] rounded-xl overflow-hidden 
        bg-gray-200 shadow-sm animate-pulse"
        >
          {/* Top Image Section */}
          <div className="relative w-full h-4/5">
            <div className="w-full h-full bg-gray-300 shimmer-effect" />

            {/* Top Badges */}
            <div className="absolute top-4 left-0 right-0 row-vCenter-hBetween px-4">
              <div className="flex gap-2">
                <div className="w-16 h-6 rounded shimmer-color" />
                <div className="w-10 h-6 rounded shimmer-color" />
                <div className="w-12 h-6 rounded shimmer-color" />
              </div>

              <div className="w-10 h-5 rounded shimmer-color" />
            </div>

            {/* Avatar + Name + Location */}
            <div className="absolute bottom-4 left-4 right-4">
              <div className="flex items-center gap-3 mb-4">
                {/* Avatar */}
                <div className="w-12 h-12 rounded-full shimmer-color border-4 border-white/40" />

                <div className="flex-1 flex flex-col gap-2">
                  <div className="h-4 w-1/2 shimmer-color rounded" />
                  <div className="h-3 w-1/3 shimmer-color rounded" />
                </div>
              </div>
            </div>
          </div>

          {/* Footer Info */}
          <div className="px-4 py-3 bg-white border-t border-gray-100 flex justify-between items-center">
            {/* Category */}
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 shimmer-color rounded-full" />
              <div className="h-4 w-24 shimmer-color rounded" />
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              <div className="h-6 w-6 shimmer-color rounded" />
              <div className="h-6 w-6 shimmer-color rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
