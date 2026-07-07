import React from "react";

export default function CompanyCard({ company, industry, description, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="p-5 bg-zinc-950/40 border border-zinc-800 hover:border-purple-500/50 rounded-xl cursor-pointer transition duration-200 text-left space-y-3"
    >
      <div>
        <h3 className="text-lg font-bold text-white">{company}</h3>
        <p className="text-xs text-purple-400 font-semibold uppercase">{industry}</p>
      </div>
      <p className="text-sm text-gray-400 line-clamp-2">{description}</p>
    </div>
  );
}
