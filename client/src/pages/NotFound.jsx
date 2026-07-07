import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] text-center px-4 space-y-6">
      <div className="space-y-2">
        <h1 className="text-8xl font-black text-purple-600">404</h1>
        <h2 className="text-2xl font-bold text-white">Analysis Lost in Orbit</h2>
        <p className="text-gray-400 max-w-sm mx-auto">
          We couldn't find the research folder or company report you were looking for.
        </p>
      </div>
      <button
        onClick={() => navigate("/")}
        className="px-6 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition font-medium"
      >
        Return to Safety (Home)
      </button>
    </div>
  );
}
