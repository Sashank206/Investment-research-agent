import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="border-b border-zinc-800 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          </div>
          <span className="font-extrabold text-white text-lg tracking-tight">Altuni <span className="text-purple-400 font-normal">Invest</span></span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/"
            className={`text-sm font-medium transition ${
              location.pathname === "/" ? "text-purple-400" : "text-gray-400 hover:text-white"
            }`}
          >
            Research
          </Link>
          <Link
            to="/history"
            className={`text-sm font-medium transition ${
              location.pathname === "/history" ? "text-purple-400" : "text-gray-400 hover:text-white"
            }`}
          >
            History
          </Link>
        </div>
      </div>
    </nav>
  );
}
