import React, { useState } from "react";

export default function SearchBar() {
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    console.log("Search term:", query);
  };

  return (
    <div className="w-full mt-24 flex justify-center px-4">
      <form
        onSubmit={handleSearch}
        className="flex w-full max-w-screen-md items-center gap-2 rounded-2xl border border-gray-200 bg-white/70 p-2 shadow-sm backdrop-blur-md hover:shadow-md transition-all duration-200"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for job title, company, or location..."
          className="flex-1 bg-transparent px-3 py-2 text-gray-900 placeholder-gray-500 focus:outline-none text-sm"
        />
        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-150"
        >
          Search
        </button>
      </form>
    </div>
  );
}
