import React, { useState, useEffect } from "react";
import Timeline from "./Timeline";

export default function LoadingScreen({ companyName }) {
  const [currentStep, setCurrentStep] = useState(0);

  const rawSteps = [
    "Researching Company Profile...",
    "Collecting Financial Statements & Metrics...",
    "Scraping Latest News & Social Sentiment...",
    "Running SWOT & Risk Assessment Models...",
    "Synthesizing Investment Score & Verdict..."
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < rawSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2500); // Progress step every 2.5 seconds

    return () => clearInterval(interval);
  }, []);

  const steps = rawSteps.map((label, idx) => {
    let status = "upcoming";
    if (idx === currentStep) status = "active";
    else if (idx < currentStep) status = "completed";
    return { label, status };
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] py-12 px-4 space-y-10">
      <div className="space-y-4 max-w-md w-full text-center">
        {/* Loading Spinner Header */}
        <div className="flex justify-center">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-full border-4 border-purple-950/40"></div>
            <div className="absolute inset-0 rounded-full border-4 border-t-purple-500 animate-spin"></div>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-white tracking-tight">
          Analyzing <span className="text-purple-400">{companyName}</span>
        </h2>
        <p className="text-sm text-gray-500 max-w-xs mx-auto">
          Our AI Investment Agent is scraping web datasets and running valuation pipelines. Please hold on.
        </p>
      </div>

      {/* Progress Timeline */}
      <div className="max-w-sm w-full bg-zinc-950/40 border border-zinc-900 rounded-2xl p-6 md:p-8 flex justify-center">
        <Timeline steps={steps} />
      </div>
    </div>
  );
}
