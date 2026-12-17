export default function FilterActions({ onApply, onClear }) {
  return (
    <div className="form-group mt-4 flex flex-col gap-3">    

      <div className="filter-save-action-btn border-0" onClick={onApply}>
        Apply Filters
      </div>
      {/* <button type="button" className="filter-clear-action-btn" onClick={onClear}>
        Clear
      </button> */}
    </div>
  );
}
