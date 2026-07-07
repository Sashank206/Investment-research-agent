import React, { useState } from "react";

export default function SearchBar({ onSearch, isLoading }) {
  const [query, setQuery] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="relative flex items-center bg-zinc-950/80 border border-zinc-800 focus-within:border-purple-500/80 focus-within:ring-2 focus-within:ring-purple-950/50 rounded-2xl p-2 transition duration-200 shadow-2xl">
        <div className="pl-3 text-zinc-500">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={isLoading}
          placeholder="Ask AI to analyze a company (e.g. Nvidia, Google...)"
          className="w-full bg-transparent border-0 text-white placeholder-zinc-500 focus:outline-none focus:ring-0 pl-3 pr-12 py-3 text-base md:text-lg"
        />

        <button
          type="submit"
          disabled={!query.trim() || isLoading}
          className="absolute right-3 p-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-zinc-800 text-white disabled:text-zinc-600 transition duration-150 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <svg className="animate-spin h-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          )}
        </button>
      </div>
    </form>
  );
}
