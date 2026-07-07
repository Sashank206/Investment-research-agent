import React from "react";

export default function SWOTCard({ swot }) {
  if (!swot) return null;

  const sections = [
    { title: "Strengths", items: swot.strengths || [], color: "border-emerald-950/80 text-emerald-400 bg-emerald-950/10" },
    { title: "Weaknesses", items: swot.weaknesses || [], color: "border-rose-950/80 text-rose-400 bg-rose-950/10" },
    { title: "Opportunities", items: swot.opportunities || [], color: "border-cyan-950/80 text-cyan-400 bg-cyan-950/10" },
    { title: "Threats", items: swot.threats || [], color: "border-amber-950/80 text-amber-400 bg-amber-950/10" }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {sections.map((section) => (
        <div key={section.title} className={`p-5 rounded-xl border ${section.color} text-left space-y-3`}>
          <h3 className="font-extrabold tracking-wide uppercase text-sm border-b pb-2 border-zinc-800/50">{section.title}</h3>
          <ul className="space-y-2 text-sm">
            {section.items.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-gray-300">
                <span className="text-zinc-600 font-bold mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
            {section.items.length === 0 && (
              <li className="text-zinc-500 italic">No points evaluated.</li>
            )}
          </ul>
        </div>
      ))}
    </div>
  );
}
