import React from "react";

export default function NewsCard({ news }) {
  if (!news) return null;

  const sentimentStyles = {
    positive: "bg-emerald-950/40 text-emerald-400 border-emerald-900/60",
    negative: "bg-red-950/40 text-red-400 border-red-900/60",
    neutral: "bg-zinc-900 text-zinc-400 border-zinc-800"
  };

  return (
    <div className="space-y-4">
      {news.map((item, index) => (
        <div key={index} className="p-4 bg-zinc-950/40 border border-zinc-800 rounded-xl text-left space-y-2.5">
          <div className="flex justify-between items-start gap-4">
            <h4 className="text-sm font-bold text-white leading-snug">{item.title}</h4>
            <span className={`px-2 py-0.5 text-[10px] font-semibold border rounded uppercase ${
              sentimentStyles[(item.sentiment || "neutral").toLowerCase()] || sentimentStyles.neutral
            }`}>
              {item.sentiment || "neutral"}
            </span>
          </div>
          <p className="text-xs text-gray-400 leading-relaxed">{item.summary}</p>
        </div>
      ))}
      {news.length === 0 && (
        <p className="text-zinc-500 italic text-center py-4 bg-zinc-950/20 border border-zinc-800 rounded-xl">
          No news reports found.
        </p>
      )}
    </div>
  );
}
