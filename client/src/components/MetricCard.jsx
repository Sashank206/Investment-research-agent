import React from "react";

export default function MetricCard({ name, value }) {
  // Format camelCase key into capitalized label (e.g. marketCap -> Market Cap)
  const formatLabel = (key) => {
    const result = key.replace(/([A-Z])/g, " $1");
    return result.charAt(0).toUpperCase() + result.slice(1);
  };

  return (
    <div className="bg-zinc-950/40 border border-zinc-800 p-4 rounded-xl flex flex-col justify-between min-h-[96px] text-left">
      <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">{formatLabel(name)}</span>
      <span className="text-xl font-bold text-white tracking-tight mt-1 leading-snug">{value || "N/A"}</span>
    </div>
  );
}
