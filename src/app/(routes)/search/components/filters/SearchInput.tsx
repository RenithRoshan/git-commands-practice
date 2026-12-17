export default function SearchInput({ query, setQuery }) {
  return (
    <div className="mb-4">
      <div className="form-group">
     
        <input
          type="text"
          className="form-control w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none"
          placeholder="Search listing.."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
    </div>
  );
}
