import React from "react";

export default function RiskCard({ risks }) {
  if (!risks) return null;

  return (
    <div className="space-y-4">
      {risks.map((risk, index) => (
        <div key={index} className="p-4 bg-zinc-950/40 border border-zinc-800 rounded-xl text-left space-y-2 hover:border-zinc-700 transition">
          <span className="px-2.5 py-0.5 text-xs font-semibold bg-red-950/40 text-red-400 border border-red-900/60 rounded-md inline-block">
            {risk.category}
          </span>
          <p className="text-sm text-gray-300 leading-relaxed">{risk.description}</p>
        </div>
      ))}
      {risks.length === 0 && (
        <p className="text-zinc-500 italic text-center py-4 bg-zinc-950/20 border border-zinc-800 rounded-xl">
          No risks reported.
        </p>
      )}
    </div>
  );
}
