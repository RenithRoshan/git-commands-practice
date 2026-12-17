export const LoadReviewState = () => {
  return (
    <>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="w-full border border-gray-200 rounded-lg p-4 flex flex-col gap-4 relative overflow-hidden bg-white">
          {/* Shimmer overlay */}
          <div className="absolute inset-0 -translate-x-full animate-pulse bg-gradient-to-r from-transparent via-gray-100 to-transparent"></div>

          {/* Header */}
          <div className="flex justify-between items-start">
            <div className="flex flex-col gap-1 flex-1">
              {/* User name and service */}
              <div className="flex items-center gap-2">
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-3 bg-gray-200 rounded w-20"></div>
              </div>
              {/* Date */}
              <div className="h-3 bg-gray-200 rounded w-24 mt-1"></div>
            </div>

            {/* Rating Stars */}
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <div
                  key={star}
                  className="w-4 h-4 bg-gray-200 rounded-sm"
                ></div>
              ))}
            </div>
          </div>

          {/* Review Text */}
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded w-full"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>

          {/* Review Images */}
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3].map((img) => (
              <div key={img} className="w-12 h-12 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
};
