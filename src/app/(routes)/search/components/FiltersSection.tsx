import FilterPanel from "./filters/FilterPanel";

export default function FiltersSection({
  handleFiltersApplied,
  resetFilter,
}: any) {
  return (
    <div className="lg:w-1/3 py-0">
      <FilterPanel
        onApplyFilters={handleFiltersApplied}
        onClearFilters={resetFilter}
      />
    </div>
  );
}
