import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export default function History() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const loadHistory = async (active = true) => {
    try {
      const response = await axios.get(`${API_BASE}/api/history`);
      if (active) {
        if (response.data?.success) {
          setHistory(response.data.data);
        } else {
          setError("Failed to retrieve report history.");
        }
      }
    } catch (err) {
      console.error(err);
      if (active) {
        setError("Failed to connect to database.");
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      loadHistory(active);
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation(); // Avoid navigating when clicking delete button
    if (!window.confirm("Are you sure you want to delete this report?")) return;
    
    try {
      const response = await axios.delete(`${API_BASE}/api/history/${id}`);
      if (response.data?.success) {
        setHistory(history.filter((item) => item.id !== id));
      } else {
        alert("Failed to delete report.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting report.");
    }
  };

  const filteredHistory = history.filter((item) =>
    item.company.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">Research History</h1>
          <p className="text-gray-400 text-sm">Review, inspect, or delete previous AI analysis reports</p>
        </div>
        <div>
          <input
            type="text"
            placeholder="Search company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full md:w-64 px-4 py-2 bg-zinc-950 border border-zinc-800 focus:outline-none focus:border-purple-500 rounded-lg text-white text-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 w-full bg-zinc-900/50 border border-zinc-800 animate-pulse rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="text-center p-8 bg-red-950/20 border border-red-900/50 rounded-xl text-red-400">{error}</div>
      ) : filteredHistory.length === 0 ? (
        <div className="text-center p-12 bg-zinc-900/30 border border-dashed border-zinc-800 rounded-xl text-gray-500">
          No reports found. Start analyzing companies to populate history!
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/dashboard?id=${item.id}`)}
              className="p-4 bg-zinc-950/40 border border-zinc-800 hover:border-purple-500/50 rounded-xl flex justify-between items-center cursor-pointer transition duration-200"
            >
              <div className="space-y-1">
                <h3 className="font-bold text-white text-lg">{item.company}</h3>
                <p className="text-xs text-gray-500">
                  Analyzed on {new Date(item.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })} at {new Date(item.createdAt).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata" })}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <span className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                  item.recommendation === "INVEST"
                    ? "bg-emerald-950/50 text-emerald-400 border border-emerald-900"
                    : item.recommendation === "HOLD"
                      ? "bg-amber-950/50 text-amber-400 border border-amber-900"
                      : "bg-red-950/50 text-red-400 border border-red-900"
                }`}>
                  {item.recommendation}
                </span>

                <div className="text-right">
                  <p className="text-xs text-gray-500">Score</p>
                  <p className="font-semibold text-white">{item.investmentScore}/100</p>
                </div>

                <button
                  onClick={(e) => handleDelete(item.id, e)}
                  className="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                  title="Delete report"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
