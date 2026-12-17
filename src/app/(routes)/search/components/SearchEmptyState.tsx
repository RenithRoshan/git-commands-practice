import AppImages from "@/lib/config/AppImages";
import Image from "next/image";

interface SearchEmptyStateProps {
  query?: string;
}

const SearchEmptyState: React.FC<SearchEmptyStateProps> = ({ query }) => (
  <div className="flex flex-col items-center justify-center w-full h-full">
    <Image
      src={query ? AppImages.noBizOnSearch : AppImages.searchForBiz}
      alt={
        query ? `No businesses found for "${query}"` : "Search for a business"
      }
      className="max-w-xs max-h-xs object-contain"
      width={300}
      height={300}
      unoptimized
    />

    <h2 className="mt-6 text-2xl font-semibold text-gray-700">
      {query
        ? `No businesses found for "${query}"`
        : "Start your search for businesses"}
    </h2>
    <p className="mt-2 text-gray-500">
      {query
        ? "Try adjusting your search or filter to find what you're looking for."
        : "Use the search bar above to find businesses by name, category, or location."}
    </p>    
  </div>
);


export default SearchEmptyState;
