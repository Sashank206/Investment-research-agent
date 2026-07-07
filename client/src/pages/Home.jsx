import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";

export default function Home() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSearch = (companyName) => {
    if (!companyName.trim()) return;
    navigate(`/dashboard?company=${encodeURIComponent(companyName.trim())}`);
  };

  const popularCompanies = ["Apple", "Tesla", "Nvidia", "Microsoft", "Alphabet"];

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="space-y-4">
          <span className="px-3 py-1 text-xs font-medium tracking-wide text-purple-400 bg-purple-950/50 border border-purple-800 rounded-full inline-block">
            AI-Powered Decision Engine
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white">
            Smart Investment <span className="bg-gradient-to-r from-purple-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">Research</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-xl mx-auto">
            Analyze companies instantly. Get institutional-grade SWOT analysis, risk evaluations, and clear INVEST or PASS calls.
          </p>
        </div>

        {/* Search Bar Component */}
        <div className="mt-8">
          <SearchBar onSearch={handleSearch} isLoading={loading} />
        </div>

        {/* Popular Searches */}
        <div className="space-y-3">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Popular Searches</p>
          <div className="flex flex-wrap justify-center gap-2">
            {popularCompanies.map((company) => (
              <button
                key={company}
                onClick={() => handleSearch(company)}
                className="px-3 py-1.5 text-sm bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 hover:bg-zinc-800 text-gray-300 rounded-lg transition duration-200"
              >
                {company}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
