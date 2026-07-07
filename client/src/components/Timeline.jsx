import React from "react";

export default function Timeline({ steps }) {
  return (
    <div className="relative border-l border-zinc-800 ml-4 pl-8 space-y-8">
      {steps.map((step, idx) => {
        const isActive = step.status === "active";
        const isCompleted = step.status === "completed";

        return (
          <div key={idx} className="relative flex items-center gap-4 text-left">
            {/* Step Icon Indicator */}
            <div className="absolute -left-[41px] flex items-center justify-center">
              {isCompleted ? (
                <div className="w-6 h-6 rounded-full bg-purple-900 border-2 border-purple-500 flex items-center justify-center text-purple-300">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              ) : isActive ? (
                <div className="relative w-6 h-6 rounded-full bg-purple-600 border-2 border-purple-400 flex items-center justify-center">
                  <span className="absolute animate-ping inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                  <div className="w-2 h-2 rounded-full bg-white"></div>
                </div>
              ) : (
                <div className="w-6 h-6 rounded-full bg-zinc-950 border-2 border-zinc-800 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-700"></div>
                </div>
              )}
            </div>

            {/* Step Label */}
            <div>
              <p className={`text-sm font-semibold tracking-wide ${
                isActive ? "text-purple-400 font-bold" : isCompleted ? "text-gray-400" : "text-gray-600"
              }`}>
                {step.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
