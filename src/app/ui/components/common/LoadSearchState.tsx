export const LoadSearchState = () => {
  return (
    <div className="absolute top-full w-full divide-y divide-gray-100 rounded-xl overflow-hidden z-50 bg-white mt-2 border border-gray-300">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 px-4 py-3 animate-pulse">
          {/* Icon */}
          <div className="h-5 w-5 rounded-full bg-gray-200 mt-1" />

          {/* Text */}
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 bg-gray-200 rounded" />
            <div className="flex items-center justify-between">
              <div className="h-3 w-24 bg-gray-100 rounded" />
              {/* Pincode */}
              <div className="h-5 w-14 bg-gray-200 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
