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
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Use Vite proxy in dev (/api → localhost:5000), or VITE_API_URL in production
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export default function Dashboard() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const companyQuery = searchParams.get("company");
  const idQuery = searchParams.get("id");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);
  const [pdfLoading, setPdfLoading] = useState(false);

  useEffect(() => {
    if (!companyQuery && !idQuery) {
      navigate("/");
      return;
    }

    const loadData = async () => {
      setLoading(true);
      setError("");
      setData(null);
      try {
        let response;
        if (idQuery) {
          response = await axios.get(`${API_BASE}/api/report/${idQuery}`);
        } else {
          response = await axios.post(`${API_BASE}/api/company/analyze`, {
            company: companyQuery,
          });
        }

        if (response.data?.success) {
          setData(response.data.data);
        } else {
          setError(response.data?.error || "Failed to generate report.");
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
        const errMsg =
          typeof err.response?.data?.error === "string"
            ? err.response.data.error
            : err.message || "Error connecting to research engine.";
        setError(errMsg);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [companyQuery, idQuery, navigate]);

  const handleDownloadPDF = async () => {
    const element = document.getElementById("report-content");
    if (!element) return;

    setPdfLoading(true);

    // Temporarily override window.getComputedStyle to intercept and clean modern colors
    const originalGetComputedStyle = window.getComputedStyle;
    window.getComputedStyle = function (el, pseudoElt) {
      const style = originalGetComputedStyle(el, pseudoElt);
      return new Proxy(style, {
        get(target, prop) {
          if (prop === "getPropertyValue") {
            return function (propertyName) {
              const val = target.getPropertyValue(propertyName);
              if (typeof val === "string" && (val.includes("oklch") || val.includes("oklab") || val.includes("color-mix"))) {
                if (propertyName === "background-color") return "rgb(9, 9, 11)";
                return "rgb(120, 119, 125)";
              }
              return val;
            };
          }
          
          const val = target[prop];
          if (typeof val === "string") {
            if (val.includes("oklch") || val.includes("oklab") || val.includes("color-mix")) {
              if (prop === "backgroundColor") return "rgb(9, 9, 11)";
              return "rgb(120, 119, 125)";
            }
          }
          return typeof val === "function" ? val.bind(target) : val;
        },
      });
    };

    try {
      const canvas = await html2canvas(element, {
        scale: 2, // High resolution
        useCORS: true,
        backgroundColor: "#09090b", // zinc-950 background
        logging: false,
        onclone: (clonedDoc) => {
          const clonedEl = clonedDoc.getElementById("report-content");
          if (clonedEl) {
            // Tailwind v4 uses oklch colors by default which html2canvas fails to parse.
            // Map oklch custom properties to Hex colors on the cloned container.
            clonedEl.style.setProperty("--color-zinc-950", "#09090b");
            clonedEl.style.setProperty("--color-zinc-900", "#18181b");
            clonedEl.style.setProperty("--color-zinc-800", "#27272a");
            clonedEl.style.setProperty("--color-zinc-700", "#3f3f46");
            clonedEl.style.setProperty("--color-zinc-600", "#52525b");
            clonedEl.style.setProperty("--color-zinc-500", "#71717a");
            clonedEl.style.setProperty("--color-zinc-400", "#a1a1aa");
            clonedEl.style.setProperty("--color-zinc-300", "#d4d4d8");
            clonedEl.style.setProperty("--color-zinc-200", "#e4e4e7");
            clonedEl.style.setProperty("--color-zinc-100", "#f4f4f5");

            clonedEl.style.setProperty("--color-purple-950", "#3b0764");
            clonedEl.style.setProperty("--color-purple-900", "#581c87");
            clonedEl.style.setProperty("--color-purple-800", "#6b21a8");
            clonedEl.style.setProperty("--color-purple-600", "#9333ea");
            clonedEl.style.setProperty("--color-purple-500", "#a855f7");
            clonedEl.style.setProperty("--color-purple-400", "#c084fc");
            clonedEl.style.setProperty("--color-purple-300", "#d8b4fe");

            clonedEl.style.setProperty("--color-red-950", "#450a0a");
            clonedEl.style.setProperty("--color-red-900", "#7f1d1d");
            clonedEl.style.setProperty("--color-red-800", "#991b1b");
            clonedEl.style.setProperty("--color-red-600", "#dc2626");
            clonedEl.style.setProperty("--color-red-500", "#ef4444");
            clonedEl.style.setProperty("--color-red-400", "#f87171");

            clonedEl.style.setProperty("--color-green-950", "#052e16");
            clonedEl.style.setProperty("--color-green-900", "#064e3b");
            clonedEl.style.setProperty("--color-green-600", "#16a34a");
            clonedEl.style.setProperty("--color-green-500", "#22c55e");
            clonedEl.style.setProperty("--color-green-400", "#4ade80");
          }

          // Sanitize all inline styles and stylesheet rules in the cloned document
          try {
            Array.from(clonedDoc.styleSheets).forEach((sheet) => {
              try {
                const sanitizeRule = (rule) => {
                  if (rule.style) {
                    for (let i = 0; i < rule.style.length; i++) {
                      const prop = rule.style[i];
                      const val = rule.style.getPropertyValue(prop);
                      if (val && (val.includes("oklch") || val.includes("oklab") || val.includes("color-mix"))) {
                        // Replace oklch/oklab/color-mix function calls with standard fallbacks
                        let cleanVal = val
                          .replace(/oklch\([^)]+\)/g, "rgb(120, 119, 125)")
                          .replace(/oklab\([^)]+\)/g, "rgb(120, 119, 125)");
                        
                        // Handle nested or complex color-mix functions
                        if (cleanVal.includes("color-mix")) {
                          cleanVal = "rgba(120, 119, 125, 0.5)";
                        }
                        rule.style.setProperty(prop, cleanVal);
                      }
                    }
                  }
                  if (rule.cssRules) {
                    Array.from(rule.cssRules).forEach(sanitizeRule);
                  }
                };
                Array.from(sheet.cssRules || []).forEach(sanitizeRule);
              } catch (sheetErr) {
                // Ignore cross-origin stylesheet security errors
              }
            });
          } catch (err) {
            console.warn("Failed to sanitize styleSheets:", err);
          }

          // Sanitize plain <style> tags (especially for Vite dynamically injected styles in dev)
          try {
            clonedDoc.querySelectorAll("style").forEach((styleEl) => {
              try {
                let cssText = styleEl.textContent;
                if (cssText && (cssText.includes("oklch") || cssText.includes("oklab") || cssText.includes("color-mix"))) {
                  let cleanText = cssText
                    .replace(/oklch\([^)]+\)/g, "rgb(120, 119, 125)")
                    .replace(/oklab\([^)]+\)/g, "rgb(120, 119, 125)");
                  
                  // Clean up color-mix functions in css rules text
                  cleanText = cleanText.replace(/color-mix\([^)]+\)/g, "rgba(120, 119, 125, 0.5)");
                  styleEl.textContent = cleanText;
                }
              } catch (styleErr) {
                // Ignore styles we cannot read
              }
            });
          } catch (err) {
            console.warn("Failed to sanitize style tags:", err);
          }
        }
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;

      // Add the first page
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight, "", "FAST");
      heightLeft -= pageHeight;

      // Add subsequent pages if the content extends beyond one page
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight, "", "FAST");
        heightLeft -= pageHeight;
      }

      const formattedCompany = data.company.replace(/[^a-z0-9]/gi, "_").toLowerCase();
      pdf.save(`${formattedCompany}_investment_report.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("An error occurred while generating the PDF. Please try printing the page instead.");
    } finally {
      window.getComputedStyle = originalGetComputedStyle;
      setPdfLoading(false);
    }
  };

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
    <div id="report-content" className="space-y-10 py-8 max-w-7xl mx-auto px-4 md:px-6">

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
        <div className="flex gap-2 flex-shrink-0" data-html2canvas-ignore>
          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 text-sm bg-zinc-900 border border-zinc-800 text-gray-300 rounded-xl hover:bg-zinc-800 transition cursor-pointer"
          >
            New Search
          </button>
          <button
            onClick={() => {
              navigator.clipboard.writeText(JSON.stringify(data, null, 2));
              alert("Report JSON copied to clipboard!");
            }}
            className="px-4 py-2 text-sm bg-purple-900/40 border border-purple-800 text-purple-300 rounded-xl hover:bg-purple-800/40 transition cursor-pointer"
          >
            Copy JSON
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={pdfLoading}
            className="px-4 py-2 text-sm bg-purple-600 border border-purple-500 text-white rounded-xl hover:bg-purple-500 transition disabled:opacity-50 flex items-center gap-1.5 cursor-pointer font-medium"
          >
            {pdfLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download PDF
              </>
            )}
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

          {data.sources && data.sources.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-white">Research Sources</h2>
              <div className="bg-zinc-950/40 border border-zinc-800 p-5 rounded-xl space-y-3">
                {data.sources.map((src, index) => (
                  <div key={index} className="flex items-start gap-2.5 text-left">
                    <svg className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-gray-300 hover:text-purple-400 transition hover:underline leading-tight"
                    >
                      {src.title}
                    </a>
                  </div>
                ))}
              </div>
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
          Report generated on {new Date(data.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}
        </p>
      )}
    </div>
  );
}
