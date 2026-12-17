import { SearchResults } from "../SearchResults";

export default function ResultsSection({
  loading,
  filteredResults,
  query,
  viewType,
  setViewType,
  chipResults,
  error,
  sort,
  setSort,
  page,
  setPage,
  pageLimit,
  setPageLimit,
  setRatingValue,
  search,
}: any) {
  return (
    <div className="w-full pt-6 md:pt-0">
      <SearchResults
        search={search}
        results={filteredResults}
        loading={loading}
        query={query}
        viewType={viewType}
        onViewChange={setViewType}
        chipResults={chipResults}
        onSortChange={(value) => setSort(value)}
        setPage={setPage} pageLimit={pageLimit}
        page={page} onLimitChange={(limit) => setPageLimit(limit)}
        onRatingChange={(rating) => setRatingValue(rating)}
      />
      {error && (
        <p className="text-red-600 mt-4 text-sm font-medium">{error}</p>
      )}
    </div>
  );
}
