import React, { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import LoadingScreen from "../components/LoadingScreen";
import RecommendationCard from "../components/RecommendationCard";
import MetricCard from "../components/MetricCard";
import SWOTCard from "../components/SWOTCard";
import RiskCard from "../components/RiskCard";
import NewsCard from "../components/NewsCard";
import MarkdownViewer from "../components/MarkdownViewer";

// Use Vite proxy in dev (/api → localhost:5000), or VITE_API_URL in production
const API_BASE = import.meta.env.VITE_API_URL || "";

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const companyQuery = searchParams.get("company");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!companyQuery) {
      navigate("/");
      return;
    }

    const analyzeCompany = async () => {
      setLoading(true);
      setError("");
      setData(null);
      try {
        const response = await axios.post(`${API_BASE}/api/company/analyze`, {
          company: companyQuery,
        });

        if (response.data?.success) {
          setData(response.data.data);
        } else {
          setError(response.data?.error || "Failed to generate report.");
        }
      } catch (err) {
        console.error("Analysis error:", err);
        // Safely extract a string error message — never set an object
        const errMsg =
          typeof err.response?.data?.error === "string"
            ? err.response.data.error
            : err.message || "Error connecting to research engine.";
        setError(errMsg);
      } finally {
        setLoading(false);
      }
    };

    analyzeCompany();
  }, [companyQuery, navigate]);

  if (loading) {
    return <LoadingScreen companyName={companyQuery || "Company"} />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <div className="bg-red-950/20 border border-red-900/50 p-8 rounded-2xl max-w-lg space-y-4">
          <div className="w-14 h-14 rounded-full bg-red-950/40 border border-red-800 flex items-center justify-center mx-auto">
            <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-red-400">Analysis Failed</h2>
          <p className="text-gray-300 text-sm leading-relaxed">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="px-5 py-2 bg-zinc-900 border border-zinc-700 hover:bg-zinc-800 text-white rounded-xl transition text-sm font-medium"
          >
            ← Back to Search
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const aiAnalysis = data.aiAnalysis || {};
  const aiExplanation = data.aiExplanation || {};

  return (
    <div className="space-y-10 py-8 max-w-7xl mx-auto px-4 md:px-6">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white">{data.company}</h1>
          <p className="text-gray-400 mt-1.5 text-sm">
            {data.profile?.industry && <span>{data.profile.industry}</span>}
            {data.profile?.founded && <span> · Founded {data.profile.founded}</span>}
            {data.profile?.headquarters && <span> · {data.profile.headquarters}</span>}
            {data.profile?.ceo && <span> · CEO: {data.profile.ceo}</span>}
          </p>
          {data.summary && (
            <p className="text-gray-400 mt-3 text-sm md:text-base max-w-3xl leading-relaxed">{data.summary}</p>
          )}
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 text-sm bg-zinc-900 border border-zinc-800 text-gray-300 rounded-xl hover:bg-zinc-800 transition"
          >
            New Search
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify(data, null, 2));
              alert("Report JSON copied to clipboard!");
            }}
            className="px-4 py-2 text-sm bg-purple-900/40 border border-purple-800 text-purple-300 rounded-xl hover:bg-purple-800/40 transition"
          >
            Copy JSON
          </button>
        </div>
      </div>

      {/* ── Recommendation Card ── */}
      <RecommendationCard
        recommendation={data.recommendation}
        confidence={data.confidence}
        investmentScore={data.investmentScore}
        reason={data.reason}
        aiExplanation={aiExplanation}
      />

      {/* ── Main Grid ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left: Financials + SWOT + AI Analysis */}
        <div className="lg:col-span-2 space-y-10">

          {/* Financial Metrics */}
          {data.financials && Object.keys(data.financials).length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Financial Health</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(data.financials).map(([key, val]) => (
                  val ? <MetricCard key={key} name={key} value={val} /> : null
                ))}
              </div>
            </section>
          )}

          {/* SWOT Analysis */}
          {data.swot && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">SWOT Analysis</h2>
              <SWOTCard swot={data.swot} />
            </section>
          )}

          {/* AI Analysis Breakdown */}
          {Object.keys(aiAnalysis).length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">AI Deep Analysis</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(aiAnalysis).map(([key, value]) => {
                  if (!value) return null;
                  const labels = {
                    businessAnalysis: "Business Model",
                    competitivePosition: "Competitive Position",
                    industryTrend: "Industry Trend",
                    managementAnalysis: "Management",
                    innovation: "Innovation & R&D",
                    growthPotential: "Growth Potential",
                  };
                  return (
                    <div key={key} className="p-5 bg-zinc-950/40 border border-zinc-800 rounded-xl space-y-2 text-left">
                      <h4 className="text-xs font-extrabold uppercase tracking-widest text-purple-400">
                        {labels[key] || key}
                      </h4>
                      <p className="text-sm text-gray-300 leading-relaxed">{value}</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right: Risks + News */}
        <div className="space-y-10">
          {data.risks && data.risks.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Risk Evaluation</h2>
              <RiskCard risks={data.risks} />
            </section>
          )}

          {data.news && data.news.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Latest News</h2>
              <NewsCard news={data.news} />
            </section>
          )}
        </div>
      </div>

      {/* ── Step-by-Step AI Logic ── */}
      {aiExplanation?.stepByStepExplanation && (
        <section className="border-t border-zinc-800 pt-8 space-y-4">
          <h2 className="text-xl font-bold text-white">Step-by-Step AI Reasoning</h2>
          <div className="bg-zinc-950/40 border border-zinc-800 p-6 rounded-2xl">
            <MarkdownViewer content={aiExplanation.stepByStepExplanation} />
          </div>
        </section>
      )}

      {/* ── Footer timestamp ── */}
      {data.createdAt && (
        <p className="text-center text-xs text-zinc-600 pb-4">
          Report generated on {new Date(data.createdAt).toLocaleString()}
        </p>
      )}
    </div>
  );
}
