import React from "react";
import ConfidenceMeter from "./ConfidenceMeter";

export default function RecommendationCard({ recommendation, confidence, investmentScore, reason, aiExplanation }) {
  const recUpper = recommendation?.toUpperCase();
  const badgeClass = recUpper === "INVEST"
    ? "bg-emerald-950/40 text-emerald-400 border-emerald-900"
    : recUpper === "HOLD"
      ? "bg-amber-950/40 text-amber-400 border-amber-900"
      : "bg-red-950/40 text-red-400 border-red-900";

  return (
    <div className="bg-zinc-950/40 border border-zinc-800 rounded-2xl p-6 md:p-8 text-left space-y-6">
      {/* Top Header: Decision & Gauges */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-zinc-800/60">
        <div className="space-y-3">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">AI Analyst Consensus</span>
          <div className="flex items-center gap-3">
            <span className={`text-3xl md:text-5xl font-black tracking-tight px-4 py-1.5 rounded-xl border ${badgeClass}`}>
              {recommendation}
            </span>
          </div>
        </div>

        {/* Confidence and Score Gauges */}
        <div className="flex gap-8 justify-around">
          <ConfidenceMeter 
            value={confidence} 
            label="Confidence" 
            colorClass={
              recUpper === "INVEST"
                ? "text-emerald-500"
                : recUpper === "HOLD"
                  ? "text-amber-500"
                  : "text-red-500"
            } 
          />
          <ConfidenceMeter 
            value={investmentScore} 
            label="Investment Score" 
            colorClass="text-purple-500" 
          />
        </div>
      </div>

      {/* Decision Reasoning */}
      <div className="space-y-2.5">
        <h3 className="text-lg font-bold text-white">Investment Thesis</h3>
        <p className="text-gray-300 text-sm md:text-base leading-relaxed">{reason}</p>
      </div>

      {/* Pros, Cons, and Key Drivers */}
      {aiExplanation && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-zinc-800/60">
          {/* Pros */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-emerald-400 flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Key Pros
            </h4>
            <ul className="space-y-2 text-xs md:text-sm text-gray-400">
              {aiExplanation.pros?.map((pro, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span>•</span>
                  <span>{pro}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cons */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-red-400 flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
              </svg>
              Key Cons
            </h4>
            <ul className="space-y-2 text-xs md:text-sm text-gray-400">
              {aiExplanation.cons?.map((con, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span>•</span>
                  <span>{con}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Key Drivers */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wide text-purple-400 flex items-center gap-1.5">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Key Drivers
            </h4>
            <ul className="space-y-2 text-xs md:text-sm text-gray-400">
              {aiExplanation.keyDrivers?.map((driver, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <span>•</span>
                  <span>{driver}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
