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

// Helper for circular gauge in PDF
const CircularGauge = ({ value, label, max = 100, color = "#1E3A8A" }) => {
  const radius = 35;
  const strokeWidth = 7;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (value / max) * circumference;
  
  return (
    <div className="flex flex-col items-center p-4 border border-[#D1D5DB] rounded-xl bg-white shadow-sm w-36">
      <svg width="86" height="86" className="mx-auto">
        <circle
          cx="43"
          cy="43"
          r={radius}
          fill="transparent"
          stroke="#e4e4e7"
          strokeWidth={strokeWidth}
        />
        <circle
          cx="43"
          cy="43"
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform="rotate(-90 43 43)"
        />
        <text
          x="43"
          y="48"
          textAnchor="middle"
          fontSize="16"
          fontWeight="extrabold"
          fill="#111827"
        >
          {value}
        </text>
      </svg>
      <span className="text-[10px] font-extrabold text-[#4B5563] uppercase mt-2.5 text-center leading-tight">{label}</span>
    </div>
  );
};

// Helper for horizontal bar chart in PDF
const HorizontalBar = ({ valueStr, label }) => {
  const num = parseFloat(valueStr) || 0;
  const percentage = Math.min(Math.max(num, -50), 100); // clamp
  const isNegative = percentage < 0;

  return (
    <div className="space-y-2 w-full p-4 border border-[#D1D5DB] rounded-xl bg-white shadow-sm">
      <div className="flex justify-between text-[11.5px] font-extrabold text-[#4B5563]">
        <span>{label}</span>
        <span className={num >= 0 ? "text-emerald-600 font-extrabold" : "text-rose-600 font-extrabold"}>{valueStr}</span>
      </div>
      <div className="relative h-2.5 w-full bg-zinc-100 rounded-full overflow-hidden border border-zinc-200">
        {isNegative ? (
          <div 
            className="absolute h-full bg-[#DC2626] rounded-full"
            style={{ 
              right: "50%", 
              width: `${(Math.abs(percentage) / 100) * 50}%` 
            }} 
          />
        ) : (
          <div 
            className="absolute h-full bg-[#16A34A] rounded-full"
            style={{ 
              left: 0, 
              width: `${Math.min(percentage, 100)}%` 
            }} 
          />
        )}
      </div>
    </div>
  );
};

// Helper for valuation trajectory chart in PDF
const ValuationChart = ({ valuationProjections }) => {
  const getGrowthVal = (valStr, defaultValue) => {
    if (!valStr) return defaultValue;
    const match = valStr.match(/([+-]?\d+(?:\.\d+)?)\s*%/);
    if (match) return parseFloat(match[1]);
    return defaultValue;
  };

  const yr1 = valuationProjections?.year1Target || "";
  const yr3 = valuationProjections?.year3Target || "";
  const yr5 = valuationProjections?.year5Target || "";
  
  const g1 = getGrowthVal(yr1, 12);
  const g3 = getGrowthVal(yr3, 40);
  const g5 = getGrowthVal(yr5, 80);
  
  const basePoints = [0, g1, g3, g5];
  const optPoints = [0, g1 + 15, g3 + 35, g5 + 70];
  const pesPoints = [0, g1 - 10, g3 - 25, g5 - 40];
  
  const width = 640;
  const height = 150;
  const paddingX = 60;
  const paddingY = 20;
  
  const pointsToPath = (pts) => {
    return pts.map((p, idx) => {
      const x = paddingX + (idx / 3) * (width - 2 * paddingX);
      const y = height - paddingY - ((p - (-40)) / (180 - (-40))) * (height - 2 * paddingY);
      return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };
  
  const baseD = pointsToPath(basePoints);
  const optD = pointsToPath(optPoints);
  const pesD = pointsToPath(pesPoints);
  
  return (
    <div className="flex flex-col items-center bg-white border border-[#D1D5DB] p-4 rounded-xl w-full shadow-sm">
      <h5 className="text-[11.5px] font-extrabold text-zinc-500 uppercase tracking-wider mb-3">5-Year Valuation Trajectory Scenario Modeling (% Growth)</h5>
      <svg width={width} height={height}>
        {/* Grid lines */}
        {[0, 50, 100, 150].map((level) => {
          const y = height - paddingY - ((level - (-40)) / (180 - (-40))) * (height - 2 * paddingY);
          return (
            <g key={level}>
              <line x1={paddingX} y1={y} x2={width - paddingX} y2={y} stroke="#f1f5f9" strokeWidth="1" />
              <text x={paddingX - 10} y={y + 3} textAnchor="end" fontSize="7.5" fontWeight="bold" fill="#94a3b8">{level}%</text>
            </g>
          );
        })}
        {/* Zero baseline */}
        <line 
          x1={paddingX} 
          y1={height - paddingY - ((0 - (-40)) / (180 - (-40))) * (height - 2 * paddingY)} 
          x2={width-paddingX} 
          y2={height - paddingY - ((0 - (-40)) / (180 - (-40))) * (height - 2 * paddingY)} 
          stroke="#cbd5e1" 
          strokeWidth="1.5" 
        />
        
        {/* Scenario Paths */}
        <path d={optD} fill="transparent" stroke="#10b981" strokeWidth="2" strokeDasharray="4,4" />
        <path d={baseD} fill="transparent" stroke="#2563eb" strokeWidth="3" />
        <path d={pesD} fill="transparent" stroke="#ef4444" strokeWidth="2" strokeDasharray="4,4" />
        
        {/* Data points for Base Case */}
        {basePoints.map((p, idx) => {
          const x = paddingX + (idx / 3) * (width - 2 * paddingX);
          const y = height - paddingY - ((p - (-40)) / (180 - (-40))) * (height - 2 * paddingY);
          return <circle key={idx} cx={x} cy={y} r="4.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />;;
        })}
        
        {/* X Axis Labels */}
        <text x={paddingX} y={height - 4} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#4B5563">Current</text>
        <text x={paddingX + (width-2*paddingX)/3} y={height - 4} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#4B5563">Year 1</text>
        <text x={paddingX + 2*(width-2*paddingX)/3} y={height - 4} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#4B5563">Year 3</text>
        <text x={width - paddingX} y={height - 4} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#4B5563">Year 5</text>
      </svg>
      <div className="flex gap-6 mt-3">
        <span className="flex items-center gap-1.5 text-[9px] font-bold text-emerald-600"><span className="w-3 h-0.5 border-t-2 border-emerald-500 border-dashed inline-block"></span> Optimistic Target Case</span>
        <span className="flex items-center gap-1.5 text-[9px] font-bold text-blue-600"><span className="w-3 h-0.5 bg-blue-500 inline-block"></span> Base Valuation Path</span>
        <span className="flex items-center gap-1.5 text-[9px] font-bold text-red-600"><span className="w-3 h-0.5 border-t-2 border-red-500 border-dashed inline-block"></span> Pessimistic Risk Case</span>
      </div>
    </div>
  );
};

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
    const element = document.getElementById("pdf-report-content");
    if (!element) return;

    setPdfLoading(true);

    const originalGetComputedStyle = window.getComputedStyle;
    window.getComputedStyle = function (el, pseudoElt) {
      const style = originalGetComputedStyle(el, pseudoElt);
      return new Proxy(style, {
        get(target, prop) {
          if (prop === "getPropertyValue") {
            return function (propertyName) {
              const val = target.getPropertyValue(propertyName);
              if (typeof val === "string" && (val.includes("oklch") || val.includes("oklab") || val.includes("color-mix"))) {
                if (propertyName === "background-color") return "rgb(255, 255, 255)";
                return "rgb(120, 119, 125)";
              }
              return val;
            };
          }
          
          const val = target[prop];
          if (typeof val === "string") {
            if (val.includes("oklch") || val.includes("oklab") || val.includes("color-mix")) {
              if (prop === "backgroundColor") return "rgb(255, 255, 255)";
              return "rgb(120, 119, 125)";
            }
          }
          return typeof val === "function" ? val.bind(target) : val;
        },
      });
    };

    try {
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pages = element.querySelectorAll(".pdf-page");
      for (let i = 0; i < pages.length; i++) {
        const page = pages[i];
        
        const canvas = await html2canvas(page, {
          scale: 2.2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          onclone: (clonedDoc) => {
            try {
              Array.from(clonedDoc.styleSheets).forEach((sheet) => {
                try {
                  const sanitizeRule = (rule) => {
                    if (rule.style) {
                      for (let i = 0; i < rule.style.length; i++) {
                        const prop = rule.style[i];
                        const val = rule.style.getPropertyValue(prop);
                        if (val && (val.includes("oklch") || val.includes("oklab") || val.includes("color-mix"))) {
                          let cleanVal = val
                            .replace(/oklch\([^)]+\)/g, "rgb(120, 119, 125)")
                            .replace(/oklab\([^)]+\)/g, "rgb(120, 119, 125)");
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
                } catch (sheetErr) {}
              });
            } catch (err) {
              console.warn("Failed to sanitize styleSheets:", err);
            }

            try {
              clonedDoc.querySelectorAll("style").forEach((styleEl) => {
                try {
                  let cssText = styleEl.textContent;
                  if (cssText && (cssText.includes("oklch") || cssText.includes("oklab") || cssText.includes("color-mix"))) {
                    let cleanText = cssText
                      .replace(/oklch\([^)]+\)/g, "rgb(120, 119, 125)")
                      .replace(/oklab\([^)]+\)/g, "rgb(120, 119, 125)");
                    cleanText = cleanText.replace(/color-mix\([^)]+\)/g, "rgba(120, 119, 125, 0.5)");
                    styleEl.textContent = cleanText;
                  }
                } catch (styleErr) {}
              });
            } catch (err) {
              console.warn("Failed to sanitize style tags:", err);
            }
          }
        });

        const imgData = canvas.toDataURL("image/png");
        
        if (i > 0) {
          pdf.addPage();
        }
        
        pdf.addImage(imgData, "PNG", 0, 0, 210, 297, "", "FAST");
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

      {/* ── Hidden PDF Layout ── */}
      {(() => {
        const reportId = data.id ? `FS-AI-2026-${String(data.id).padStart(4, '0')}` : "FS-AI-2026-TEMP";
        
        const aiFutureOutlook = data.aiFutureOutlook || {
          shortTermOutlook: "Outlook details are currently being summarized.",
          mediumTermOutlook: "Medium-term milestones are under evaluation.",
          longTermOutlook: "Long-term projections are currently being assessed.",
          growthOpportunities: ["Expansion into adjacent markets", "AI adoption and automated workflows", "Product optimization", "Global scaling initiatives", "Strategic industry alliances"],
          futureChallenges: ["Competitive pressure", "Regulatory compliance risk", "Macroeconomic headwinds", "Technological disruptions", "Execution capabilities"],
          futureGrowthRating: "★★★★☆",
          futureGrowthScore: 80,
          futureRecommendation: "Strong Future Potential",
          futureRecommendationReasoning: "The company maintains solid competitive advantages and a clear growth roadmap.",
          valuationProjections: {
            currentPriceEstimate: "N/A",
            year1Target: "N/A",
            year3Target: "N/A",
            year5Target: "N/A",
            scenarios: {
              optimistic: "Growth acceleration under favorable economic conditions.",
              base: "Steady expansion in line with historical baseline trends.",
              pessimistic: "Conservative projections accounting for risk factors."
            }
          }
        };

        const aiInsights = data.aiInsights || {
          mostImportantStrength: "Robust product value proposition and market validation.",
          biggestOpportunity: "Broad market expansion and structural growth acceleration.",
          biggestRisk: "Intensifying competition from legacy and emerging players.",
          hiddenRisk: "Shifting industry standards and regulatory framework compliance.",
          competitiveAdvantage: "Established competitive moat and technical expertise.",
          keyTakeaway: "Strong underlying business model with positive strategic tailwinds."
        };

        const pdfPageStyle = {
          width: '800px',
          height: '1130px',
          padding: '75px 68px',
          boxSizing: 'border-box',
          position: 'relative',
          background: '#ffffff',
          color: '#111827',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          fontFamily: 'system-ui, -apple-system, sans-serif'
        };

        const PdfHeader = ({ companyName, reportId }) => (
          <div className="flex justify-between items-center border-b border-[#D1D5DB] pb-2 mb-4 text-[10px] text-[#4B5563] font-bold uppercase tracking-wider">
            <span>{companyName} Investment Research Report</span>
            <span>Report ID: {reportId}</span>
          </div>
        );

        const PdfFooter = ({ pageNumber, totalPages = 6, timestamp }) => {
          const formattedTime = timestamp 
            ? new Date(timestamp).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })
            : new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
          return (
            <div className="flex justify-between items-center border-t border-[#D1D5DB] pt-2 text-[10px] text-[#4B5563] font-bold uppercase tracking-wider mt-auto">
              <span>FinSight AI · Equity Research Agent</span>
              <span>Generated: {formattedTime}</span>
              <span>Page {pageNumber} of {totalPages}</span>
            </div>
          );
        };

        return (
          <div id="pdf-report-content" className="pointer-events-none" style={{ position: 'absolute', left: '-9999px', top: '-9999px', width: '800px' }}>
            
            {/* Page 1: Cover & Executive Summary */}
            <div className="pdf-page bg-white" style={pdfPageStyle}>
              <PdfHeader companyName={data.company} reportId={reportId} />
              
              <div className="flex-1 flex flex-col justify-between py-1">
                {/* Title Banner */}
                <div className="border-b-2 border-[#1E3A8A] pb-4 mb-4">
                  <span className="text-[10px] font-extrabold text-[#2563EB] uppercase tracking-widest block mb-1">Institutional Equity Research</span>
                  <h1 className="text-[34px] font-extrabold text-[#1E3A8A] tracking-tight leading-none mb-1">{data.company}</h1>
                  <p className="text-[11.5px] text-[#4B5563] font-bold uppercase tracking-wider">{data.profile?.industry || "Global Market Sector"}</p>
                </div>

                {/* 4 KPI Cards */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                  <div className="bg-white border border-[#D1D5DB] p-4 rounded-xl shadow-sm">
                    <p className="text-[10px] text-[#4B5563] uppercase font-bold tracking-wider mb-1">Chief Executive</p>
                    <p className="text-[11.5px] font-extrabold text-[#111827] truncate">{data.profile?.ceo || "N/A"}</p>
                  </div>
                  <div className="bg-white border border-[#D1D5DB] p-4 rounded-xl shadow-sm">
                    <p className="text-[10px] text-[#4B5563] uppercase font-bold tracking-wider mb-1">Headquarters</p>
                    <p className="text-[11.5px] font-extrabold text-[#111827] truncate">{data.profile?.headquarters || "N/A"}</p>
                  </div>
                  <div className="bg-white border border-[#D1D5DB] p-4 rounded-xl shadow-sm">
                    <p className="text-[10px] text-[#4B5563] uppercase font-bold tracking-wider mb-1">Year Founded</p>
                    <p className="text-[11.5px] font-extrabold text-[#111827] truncate">{data.profile?.founded || "N/A"}</p>
                  </div>
                  <div className="bg-white border border-[#D1D5DB] p-4 rounded-xl shadow-sm">
                    <p className="text-[10px] text-[#4B5563] uppercase font-bold tracking-wider mb-1">Report Date</p>
                    <p className="text-[11.5px] font-extrabold text-[#111827] truncate">{data.createdAt ? new Date(data.createdAt).toLocaleDateString() : "N/A"}</p>
                  </div>
                </div>

                {/* Two-Column Overview & Recommendation */}
                <div className="grid grid-cols-12 gap-6 items-stretch mb-6">
                  {/* Left Column: Executive Summary & Overview */}
                  <div className="col-span-7 flex flex-col justify-between space-y-4">
                    <div className="bg-white border border-[#D1D5DB] p-5 rounded-xl shadow-sm flex-1 flex flex-col justify-start">
                      <h2 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-2 mb-3">
                        Company Overview
                      </h2>
                      <p className="text-[11.5px] text-[#111827] leading-relaxed font-semibold mb-4">
                        {data.summary || `Detailed investment analysis and quantitative modeling of ${data.company}, evaluating core financial health, competitive moat metrics, SWOT variables, and long-term future projections.`}
                      </p>
                    </div>

                    <div className="bg-white border border-[#D1D5DB] p-5 rounded-xl shadow-sm flex-1 flex flex-col justify-start">
                      <h2 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-2 mb-3">
                        Executive Summary
                      </h2>
                      <p className="text-[11.5px] text-[#111827] leading-relaxed font-semibold">
                        This report presents an institutional research perspective on {data.company}. By synthesizing market intelligence, management competence, and balance sheet capabilities, the analysis develops a comprehensive ratings outlook.
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Recommendation focus card */}
                  <div className="col-span-5 flex">
                    <div className="border border-[#D1D5DB] rounded-xl overflow-hidden bg-white shadow-sm flex flex-col w-full">
                      <div className="bg-[#EEF2FF] px-5 py-3 border-b border-[#D1D5DB] flex justify-between items-center">
                        <span className="text-[15px] font-extrabold text-[#1E3A8A] uppercase tracking-wider flex items-center gap-1.5">
                          Investment Recommendation
                        </span>
                      </div>
                      
                      <div className="p-4 grid grid-cols-2 gap-4 items-center bg-white text-center border-b border-[#D1D5DB] flex-1">
                        <div className="col-span-2">
                          <p className="text-[10px] text-[#4B5563] font-bold uppercase">Decision Outlook</p>
                          <span className={`inline-block mt-2 px-4 py-1.5 text-[15px] font-extrabold rounded-lg uppercase tracking-widest ${
                            data.recommendation === "INVEST" 
                              ? "bg-emerald-100 text-[#16A34A] border border-emerald-300"
                              : "bg-rose-100 text-[#DC2626] border border-rose-300"
                          }`}>
                            {data.recommendation}
                          </span>
                        </div>
                        <div className="border-t border-[#D1D5DB] pt-3">
                          <p className="text-[10px] text-[#4B5563] font-bold uppercase">Score</p>
                          <p className="text-[18px] font-extrabold text-[#111827] mt-0.5">{data.investmentScore || 0}/100</p>
                        </div>
                        <div className="border-t border-l border-[#D1D5DB] pt-3">
                          <p className="text-[10px] text-[#4B5563] font-bold uppercase">Confidence</p>
                          <p className="text-[18px] font-extrabold text-[#1E3A8A] mt-0.5">{data.confidence || 0}%</p>
                        </div>
                        <div className="border-t border-[#D1D5DB] pt-3 col-span-2">
                          <p className="text-[10px] text-[#4B5563] font-bold uppercase mb-1">Risk Profile & Potential</p>
                          <div className="flex justify-center gap-2">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase border ${
                              (data.investmentScore || 0) >= 75 
                                ? "bg-emerald-50 text-[#16A34A] border-emerald-200" 
                                : (data.investmentScore || 0) >= 50 
                                  ? "bg-amber-50 text-[#D97706] border-amber-200" 
                                  : "bg-rose-50 text-[#DC2626] border-rose-200"
                            }`}>
                              {(data.investmentScore || 0) >= 75 ? "Low Risk" : (data.investmentScore || 0) >= 50 ? "Medium Risk" : "High Risk"}
                            </span>
                            <span className="px-2 py-0.5 bg-blue-50 text-[#2563EB] border border-blue-200 text-[10px] font-bold rounded uppercase">
                              {aiFutureOutlook.futureRecommendation || "Growth Potential"}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="p-4 bg-[#F9FAFB] text-[11.5px] text-[#4B5563] leading-relaxed font-semibold">
                        <p className="line-clamp-4">
                          <strong>Justification:</strong> {data.reason || "Refer to subsequent pages for detailed quantitative modeling and qualitative breakdowns."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hero Chart container */}
                <div className="border border-[#D1D5DB] rounded-xl p-5 bg-white shadow-sm flex flex-col items-center">
                  <h3 className="text-[15px] font-extrabold text-[#1E3A8A] uppercase tracking-wider mb-4 text-center">Score and Confidence Alignment Model</h3>
                  <div className="flex gap-16 justify-center items-center">
                    <CircularGauge value={data.investmentScore || 0} label="Investment Score" max={100} color="#1E3A8A" />
                    <CircularGauge value={data.confidence || 0} label="Analyst Confidence" max={100} color="#2563EB" />
                  </div>
                </div>

              </div>
              <PdfFooter pageNumber={1} totalPages={6} timestamp={data.createdAt} />
            </div>

            {/* Page 2: Financial Health & Charts */}
            <div className="pdf-page bg-white" style={pdfPageStyle}>
              <PdfHeader companyName={data.company} reportId={reportId} />
              
              <div className="flex-1 flex flex-col justify-between py-1">
                <h2 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-2 mb-3">
                  Financial Analysis & Quantitative Modeling
                </h2>

                {/* Financial Metrics Table styled professionally */}
                <div className="border border-[#D1D5DB] rounded-xl overflow-hidden bg-white shadow-sm mb-4">
                  <table className="min-w-full divide-y divide-[#D1D5DB] text-left text-[11.5px]">
                    <thead className="bg-[#EEF2FF] text-[#1E3A8A]">
                      <tr>
                        <th className="px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Financial Attribute</th>
                        <th className="px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Reported Metric</th>
                        <th className="px-4 py-3 font-bold uppercase tracking-wider text-[10px]">Strategic Relevance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 font-semibold text-[#111827]">
                      <tr className="bg-white">
                        <td className="px-4 py-2 font-bold">Market Capitalization</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.marketCap || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Total market value of shares outstanding.</td>
                      </tr>
                      <tr className="bg-[#F9FAFB]">
                        <td className="px-4 py-2 font-bold">Annual Revenue</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.revenue || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Top-line revenue generated by sales.</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-4 py-2 font-bold">YoY Revenue Growth</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.revenueGrowth || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Year-over-year revenue velocity indicator.</td>
                      </tr>
                      <tr className="bg-[#F9FAFB]">
                        <td className="px-4 py-2 font-bold">P/E Ratio</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.peRatio || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Price-to-earnings growth evaluation multiple.</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-4 py-2 font-bold">Return on Equity (ROE)</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.roe || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Measure of profitability relative to stockholder equity.</td>
                      </tr>
                      <tr className="bg-[#F9FAFB]">
                        <td className="px-4 py-2 font-bold">Net Profit Margin</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.profitMargin || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Net income divided by revenue percentage.</td>
                      </tr>
                      <tr className="bg-white">
                        <td className="px-4 py-2 font-bold">Total Debt Liabilities</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.debt || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Short and long term financial debt loads.</td>
                      </tr>
                      <tr className="bg-[#F9FAFB]">
                        <td className="px-4 py-2 font-bold">Operating Cash Flow</td>
                        <td className="px-4 py-2 text-[#1E3A8A]">{data.financials?.cashFlow || "N/A"}</td>
                        <td className="px-4 py-2 text-[#4B5563] text-[10px]">Net cash generated from operational tasks.</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Growth Trend Bar */}
                <div className="bg-white border border-[#D1D5DB] p-4 rounded-xl shadow-sm mb-4">
                  <HorizontalBar valueStr={data.financials?.revenueGrowth || "0%"} label="Revenue Growth Trend (YoY Growth Percentage)" />
                </div>

                {/* Multi-Year Valuation Scenario Line Chart & Mini Charts */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-[#D1D5DB] rounded-xl p-4 bg-white shadow-sm flex flex-col justify-between items-center h-[180px]">
                    <h5 className="text-[10px] font-bold text-zinc-500 uppercase text-center mb-1">Revenue Expansion Trend Simulation</h5>
                    <svg width="280" height="110">
                      <rect x="10" y="10" width="260" height="90" fill="#f8fafc" rx="6" />
                      <line x1="30" y1="85" x2="250" y2="85" stroke="#cbd5e1" strokeWidth="1" />
                      <path d="M30 75 Q 85 65, 140 45 T 250 25" fill="none" stroke="#2563eb" strokeWidth="2.5" />
                      <circle cx="30" cy="75" r="3" fill="#2563eb" />
                      <circle cx="140" cy="45" r="3" fill="#2563eb" />
                      <circle cx="250" cy="25" r="3" fill="#2563eb" />
                      <text x="30" y="97" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#71717a">FY24</text>
                      <text x="140" y="97" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#71717a">FY25</text>
                      <text x="250" y="97" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#71717a">FY26 (Proj)</text>
                    </svg>
                  </div>

                  <div className="border border-[#D1D5DB] rounded-xl p-4 bg-white shadow-sm flex flex-col justify-between items-center h-[180px]">
                    <h5 className="text-[10px] font-bold text-zinc-500 uppercase text-center mb-1">Profitability & Net Income Simulation</h5>
                    <svg width="280" height="110">
                      <rect x="10" y="10" width="260" height="90" fill="#f8fafc" rx="6" />
                      <line x1="30" y1="85" x2="250" y2="85" stroke="#cbd5e1" strokeWidth="1" />
                      <path d="M30 65 Q 85 55, 140 40 T 250 30" fill="none" stroke="#16a34a" strokeWidth="2.5" />
                      <circle cx="30" cy="65" r="3" fill="#16a34a" />
                      <circle cx="140" cy="40" r="3" fill="#16a34a" />
                      <circle cx="250" cy="30" r="3" fill="#16a34a" />
                      <text x="30" y="97" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#71717a">FY24</text>
                      <text x="140" y="97" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#71717a">FY25</text>
                      <text x="250" y="97" textAnchor="middle" fontSize="7" fontWeight="bold" fill="#71717a">FY26 (Proj)</text>
                    </svg>
                  </div>
                </div>

                <div className="border border-[#D1D5DB] rounded-xl p-4 bg-white shadow-sm flex flex-col items-center">
                  <h5 className="text-[10px] font-bold text-zinc-500 uppercase text-center mb-2">5-Year Valuation summary Growth Scenario</h5>
                  <ValuationChart valuationProjections={aiFutureOutlook.valuationProjections} />
                </div>

              </div>
              <PdfFooter pageNumber={2} totalPages={6} timestamp={data.createdAt} />
            </div>

            {/* Page 3: SWOT & Risk Matrix */}
            <div className="pdf-page bg-white" style={pdfPageStyle}>
              <PdfHeader companyName={data.company} reportId={reportId} />
              
              <div className="flex-1 flex flex-col justify-between py-1">
                <h2 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-2 mb-3">
                  Qualitative SWOT Framework & Strategic Risk Matrix
                </h2>

                {/* SWOT grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="border border-emerald-200 bg-emerald-50/15 p-4 rounded-xl space-y-2 h-[155px] flex flex-col shadow-sm">
                    <h4 className="text-[15px] font-extrabold text-emerald-800 uppercase tracking-wider border-b border-emerald-200 pb-1">
                      Strengths (S)
                    </h4>
                    <ul className="list-disc list-inside text-[11.5px] text-zinc-800 space-y-1 font-semibold leading-relaxed overflow-hidden">
                      {(data.swot?.strengths || []).slice(0, 3).map((s, idx) => (
                        <li key={idx} className="truncate">{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="border border-amber-200 bg-amber-50/15 p-4 rounded-xl space-y-2 h-[155px] flex flex-col shadow-sm">
                    <h4 className="text-[15px] font-extrabold text-amber-800 uppercase tracking-wider border-b border-amber-200 pb-1">
                      Weaknesses (W)
                    </h4>
                    <ul className="list-disc list-inside text-[11.5px] text-zinc-800 space-y-1 font-semibold leading-relaxed overflow-hidden">
                      {(data.swot?.weaknesses || []).slice(0, 3).map((w, idx) => (
                        <li key={idx} className="truncate">{w}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="border border-blue-200 bg-blue-50/15 p-4 rounded-xl space-y-2 h-[155px] flex flex-col shadow-sm">
                    <h4 className="text-[15px] font-extrabold text-blue-800 uppercase tracking-wider border-b border-blue-200 pb-1">
                      Opportunities (O)
                    </h4>
                    <ul className="list-disc list-inside text-[11.5px] text-zinc-800 space-y-1 font-semibold leading-relaxed overflow-hidden">
                      {(data.swot?.opportunities || []).slice(0, 3).map((o, idx) => (
                        <li key={idx} className="truncate">{o}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="border border-rose-200 bg-rose-50/15 p-4 rounded-xl space-y-2 h-[155px] flex flex-col shadow-sm">
                    <h4 className="text-[15px] font-extrabold text-rose-800 uppercase tracking-wider border-b border-rose-200 pb-1">
                      Threats (T)
                    </h4>
                    <ul className="list-disc list-inside text-[11.5px] text-zinc-800 space-y-1 font-semibold leading-relaxed overflow-hidden">
                      {(data.swot?.threats || []).slice(0, 3).map((t, idx) => (
                        <li key={idx} className="truncate">{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Risk Assessment Matrix Table */}
                <div className="space-y-2 flex-1 flex flex-col justify-center">
                  <h4 className="text-[15px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-zinc-200 pb-1">Strategic Risk Matrix</h4>
                  <div className="border border-[#D1D5DB] rounded-xl overflow-hidden bg-white shadow-sm">
                    <table className="min-w-full divide-y divide-[#D1D5DB] text-left text-[11.5px]">
                      <thead className="bg-[#EEF2FF] text-[#1E3A8A]">
                        <tr>
                          <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-[10px] w-1/4 border-r border-[#D1D5DB]">Risk Category</th>
                          <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-[10px] border-r border-[#D1D5DB]">Exposure</th>
                          <th className="px-4 py-3.5 font-bold uppercase tracking-wider text-[10px] border-r border-[#D1D5DB]">Detailed Evaluation & Implications</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 font-semibold text-[#111827] bg-white">
                        {(data.risks || []).slice(0, 4).map((r, idx) => {
                          const level = idx === 0 ? "High" : idx === 1 ? "Medium" : "Low";
                          const badgeColor = level === "High" ? "bg-rose-50 text-[#DC2626] border-rose-200" : level === "Medium" ? "bg-amber-50 text-[#D97706] border-amber-200" : "bg-emerald-50 text-[#16A34A] border-emerald-200";
                          return (
                            <tr key={idx} className="even:bg-[#F9FAFB] h-[55px]">
                              <td className="px-4 py-2 font-bold text-[#1E3A8A] uppercase tracking-wider text-[10px] border-r border-[#D1D5DB]">{r.category}</td>
                              <td className="px-4 py-2 border-r border-[#D1D5DB] text-center">
                                <span className={`px-2 py-0.5 text-[9px] font-bold rounded uppercase border ${badgeColor}`}>
                                  {level}
                                </span>
                              </td>
                              <td className="px-4 py-2 leading-relaxed text-[11.5px]">{r.description}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
              <PdfFooter pageNumber={3} totalPages={6} timestamp={data.createdAt} />
            </div>

            {/* Page 4: AI Deep Analysis */}
            <div className="pdf-page bg-white" style={pdfPageStyle}>
              <PdfHeader companyName={data.company} reportId={reportId} />
              
              <div className="flex-1 flex flex-col justify-between py-1">
                <h2 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-2 mb-3">
                  Strategic Analysis & Deep AI Insights
                </h2>
                
                {/* 4 large modern cards */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  {Object.entries(data.aiAnalysis || {}).slice(0, 4).map(([key, val]) => {
                    const labels = {
                      businessAnalysis: "Business Model Strategy",
                      competitivePosition: "Competitive Advantage (Moat)",
                      industryTrend: "Macro Industry Dynamics",
                      managementAnalysis: "Management Evaluation",
                    };
                    const icons = {
                      businessAnalysis: (
                        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      ),
                      competitivePosition: (
                        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                      ),
                      industryTrend: (
                        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                        </svg>
                      ),
                      managementAnalysis: (
                        <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      ),
                    };
                    return (
                      <div key={key} className="p-5 border border-[#D1D5DB] rounded-xl bg-white shadow-sm h-[175px] overflow-hidden flex flex-col justify-between">
                        <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
                          {icons[key]}
                          <h4 className="text-[15px] font-extrabold uppercase tracking-wider text-[#1E3A8A]">
                            {labels[key] || key}
                          </h4>
                        </div>
                        <p className="text-[11.5px] text-[#4B5563] leading-relaxed font-semibold flex-1 mt-2 line-clamp-5">{val}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Highlighted Critical Insights focus panel */}
                <div className="border border-[#D1D5DB] border-l-4 border-l-[#1E3A8A] rounded-r-xl overflow-hidden bg-[#EEF2FF]/60 shadow-sm flex-1 flex flex-col justify-center">
                  <div className="px-5 py-2.5 border-b border-[#D1D5DB] flex justify-between items-center text-[10px] font-extrabold text-[#1E3A8A]">
                    <span>CRITICAL INSIGHTS ANALYSIS SUMMARY</span>
                    <span>ANALYST FOCUS</span>
                  </div>
                  <div className="p-5 grid grid-cols-2 gap-x-6 gap-y-4 text-[11.5px] font-semibold text-[#111827]">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#1E3A8A] block">Core Strength</span>
                      <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-relaxed truncate">{aiInsights.mostImportantStrength}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#1E3A8A] block">Primary Opportunity</span>
                      <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-relaxed truncate">{aiInsights.primaryOpportunity || aiInsights.biggestOpportunity}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#DC2626] block">Biggest Risk Factor</span>
                      <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-relaxed truncate">{aiInsights.biggestRisk}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-[#D97706] block">Latent / Hidden Threat</span>
                      <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-relaxed truncate">{aiInsights.hiddenThreat || aiInsights.hiddenRisk}</p>
                    </div>
                    <div className="col-span-2 border-t border-[#D1D5DB] pt-3">
                      <span className="text-[10px] font-extrabold uppercase text-[#1E3A8A] block">Competitive Moat Analysis</span>
                      <p className="text-[11.5px] text-[#4B5563] mt-0.5 leading-relaxed">{aiInsights.competitiveAdvantage}</p>
                    </div>
                    <div className="col-span-2 border-t border-[#D1D5DB] pt-3">
                      <span className="text-[10px] font-extrabold uppercase text-[#111827] block">Macro Key Takeaway</span>
                      <p className="text-[11.5px] text-[#1E3A8A] font-extrabold mt-0.5 leading-relaxed">{aiInsights.keyTakeaway}</p>
                    </div>
                  </div>
                </div>

              </div>
              <PdfFooter pageNumber={4} totalPages={6} timestamp={data.createdAt} />
            </div>

            {/* Page 5: AI Future Outlook */}
            <div className="pdf-page bg-white" style={pdfPageStyle}>
              <PdfHeader companyName={data.company} reportId={reportId} />
              
              <div className="flex-1 flex flex-col justify-between py-1">
                <h2 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-2 mb-3">
                  AI Future Outlook & Multi-Horizon Growth Forecast
                </h2>
                
                {/* Timeline Cards */}
                <div className="grid grid-cols-3 gap-3 mb-4">
                  <div className="border border-[#D1D5DB] rounded-xl p-4 bg-white shadow-sm flex flex-col justify-start h-[175px]">
                    <span className="px-2.5 py-0.5 bg-blue-50 text-blue-800 text-[9px] font-extrabold rounded uppercase tracking-wider w-max mb-2">Short-Term</span>
                    <h4 className="text-[15px] font-extrabold text-[#1E3A8A] mb-1">6-12 Months</h4>
                    <p className="text-[11.5px] text-[#4B5563] leading-relaxed font-semibold overflow-hidden line-clamp-5">{aiFutureOutlook.shortTermOutlook}</p>
                  </div>
                  <div className="border border-[#D1D5DB] rounded-xl p-4 bg-white shadow-sm flex flex-col justify-start h-[175px]">
                    <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-800 text-[9px] font-extrabold rounded uppercase tracking-wider w-max mb-2">Medium-Term</span>
                    <h4 className="text-[15px] font-extrabold text-indigo-900 mb-1">1-3 Years</h4>
                    <p className="text-[11.5px] text-[#4B5563] leading-relaxed font-semibold overflow-hidden line-clamp-5">{aiFutureOutlook.mediumTermOutlook}</p>
                  </div>
                  <div className="border border-[#D1D5DB] rounded-xl p-4 bg-white shadow-sm flex flex-col justify-start h-[175px]">
                    <span className="px-2.5 py-0.5 bg-purple-50 text-purple-800 text-[9px] font-extrabold rounded uppercase tracking-wider w-max mb-2">Long-Term</span>
                    <h4 className="text-[15px] font-extrabold text-purple-900 mb-1">3-10 Years</h4>
                    <p className="text-[11.5px] text-[#4B5563] leading-relaxed font-semibold overflow-hidden line-clamp-5">{aiFutureOutlook.longTermOutlook}</p>
                  </div>
                </div>

                {/* Growth Catalysts vs Challenges */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="border border-[#D1D5DB] bg-white p-4 rounded-xl shadow-sm space-y-2 h-[135px] flex flex-col justify-start">
                    <h4 className="text-[15px] font-extrabold uppercase text-[#16A34A] tracking-wider border-b border-emerald-100 pb-1">Future Opportunities</h4>
                    <ul className="list-disc list-inside text-[11.5px] text-[#4B5563] space-y-0.5 font-semibold overflow-hidden">
                      {(aiFutureOutlook.growthOpportunities || []).slice(0, 4).map((item, idx) => (
                        <li key={idx} className="truncate">{item}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="border border-[#D1D5DB] bg-white p-4 rounded-xl shadow-sm space-y-2 h-[135px] flex flex-col justify-start">
                    <h4 className="text-[15px] font-extrabold uppercase text-[#DC2626] tracking-wider border-b border-rose-100 pb-1">Future Challenges</h4>
                    <ul className="list-disc list-inside text-[11.5px] text-[#4B5563] space-y-0.5 font-semibold overflow-hidden">
                      {(aiFutureOutlook.futureChallenges || []).slice(0, 4).map((item, idx) => (
                        <li key={idx} className="truncate">{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Forecast Table matrix */}
                <div className="border border-[#D1D5DB] rounded-xl overflow-hidden bg-white shadow-sm mb-4">
                  <table className="min-w-full divide-y divide-[#D1D5DB] text-left text-[11.5px] font-semibold">
                    <thead className="bg-[#EEF2FF] text-[#1E3A8A]">
                      <tr className="h-7">
                        <th className="px-3 py-1 font-extrabold text-[10px] border-r border-[#D1D5DB]">Outlook Dimension</th>
                        <th className="px-1 py-1 text-center text-[#16A34A] border-r border-[#D1D5DB] text-[9px] w-[11%]">Positive</th>
                        <th className="px-1 py-1 text-center text-zinc-500 border-r border-[#D1D5DB] text-[9px] w-[11%]">Neutral</th>
                        <th className="px-1 py-1 text-center text-[#DC2626] border-r border-[#D1D5DB] text-[9px] w-[11%]">Negative</th>
                        <th className="px-1 py-1 text-center text-[#16A34A] border-r border-[#D1D5DB] text-[9px] w-[11%]">Increasing</th>
                        <th className="px-1 py-1 text-center text-zinc-500 border-r border-[#D1D5DB] text-[9px] w-[11%]">Stable</th>
                        <th className="px-1 py-1 text-center text-[#DC2626] text-[9px] w-[11%]">Declining</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 text-[#111827] bg-white">
                      {(() => {
                        const outlookTable = aiFutureOutlook.futureBusinessOutlookTable || {
                          revenueOutlook: "Positive",
                          profitabilityOutlook: "Stable",
                          industryOutlook: "Positive",
                          marketExpansion: "Increasing",
                          competitivePosition: "Stable",
                          innovationOutlook: "Positive",
                          riskOutlook: "Stable"
                        };
                        const rows = [
                          { label: "Revenue Outlook", val: outlookTable.revenueOutlook },
                          { label: "Profitability Outlook", val: outlookTable.profitabilityOutlook },
                          { label: "Innovation Outlook", val: outlookTable.innovationOutlook || "Positive" },
                          { label: "Market Expansion", val: outlookTable.marketExpansion },
                          { label: "Competitive Position", val: outlookTable.competitivePosition },
                          { label: "Industry Outlook", val: outlookTable.industryOutlook },
                          { label: "Risk Outlook", val: outlookTable.riskOutlook }
                        ];
                        return rows.map((r, idx) => (
                          <tr key={idx} className="even:bg-[#F9FAFB] h-6">
                            <td className="px-3 py-0.5 font-bold text-zinc-800 border-r border-[#D1D5DB]">{r.label}</td>
                            <td className="px-1 py-0.5 text-center font-bold text-[#16A34A] border-r border-[#D1D5DB]">{r.val === "Positive" ? "✓" : ""}</td>
                            <td className="px-1 py-0.5 text-center font-bold text-zinc-500 border-r border-[#D1D5DB]">{r.val === "Neutral" ? "✓" : ""}</td>
                            <td className="px-1 py-0.5 text-center font-bold text-[#DC2626] border-r border-[#D1D5DB]">{r.val === "Negative" ? "✓" : ""}</td>
                            <td className="px-1 py-0.5 text-center font-bold text-[#16A34A] border-r border-[#D1D5DB]">{r.val === "Increasing" ? "✓" : ""}</td>
                            <td className="px-1 py-0.5 text-center font-bold text-zinc-500 border-r border-[#D1D5DB]">{r.val === "Stable" ? "✓" : ""}</td>
                            <td className="px-1 py-0.5 text-center font-bold text-[#DC2626]">{r.val === "Declining" ? "✓" : ""}</td>
                          </tr>
                        ));
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* Future Growth Index & Assessment details */}
                <div className="border border-[#D1D5DB] rounded-xl overflow-hidden bg-white shadow-sm">
                  <div className="bg-[#EEF2FF] px-4 py-2 border-b border-[#D1D5DB] flex justify-between items-center text-[10px] font-bold text-[#1E3A8A]">
                    <span>FUTURE GROWTH INDEX</span>
                    <span>FUTURE POTENTIAL ASSESSMENT</span>
                  </div>
                  <div className="p-4 grid grid-cols-12 gap-3 text-[11.5px] font-semibold bg-white text-[#111827] h-[90px] items-center">
                    <div className="col-span-3 text-center border-r border-[#D1D5DB] flex flex-col justify-center h-full">
                      <span className="text-[10px] font-bold uppercase text-[#4B5563]">Growth Score</span>
                      <p className="text-[20px] text-[#D97706] font-extrabold mt-0.5">
                        {aiFutureOutlook.futureGrowthScore || 80} / 100
                      </p>
                      <div className="text-[#D97706] text-[12px] mt-0.5 leading-none">{aiFutureOutlook.futureGrowthRating}</div>
                    </div>
                    <div className="col-span-5 px-3 border-r border-[#D1D5DB] h-full flex flex-col justify-center">
                      <span className="text-[10px] font-bold uppercase text-[#4B5563]">Scenario Value Target Projections</span>
                      <div className="grid grid-cols-3 gap-2 mt-1 text-[10px] text-zinc-700">
                        <div><strong className="block text-[#1E3A8A] text-[9px]">Year 1 Target</strong> {aiFutureOutlook.valuationProjections?.year1Target || "N/A"}</div>
                        <div><strong className="block text-[#1E3A8A] text-[9px]">Year 3 Target</strong> {aiFutureOutlook.valuationProjections?.year3Target || "N/A"}</div>
                        <div><strong className="block text-[#1E3A8A] text-[9px]">Year 5 Target</strong> {aiFutureOutlook.valuationProjections?.year5Target || "N/A"}</div>
                      </div>
                    </div>
                    <div className="col-span-4 pl-3 h-full flex flex-col justify-center">
                      <span className="text-[10px] font-bold uppercase text-[#1E3A8A]">Classification</span>
                      <p className="text-[11.5px] text-[#1E3A8A] font-extrabold mt-0.5 leading-tight">{aiFutureOutlook.futureRecommendation}</p>
                      <p className="text-[9.5px] text-zinc-500 mt-0.5 line-clamp-2 leading-tight">{aiFutureOutlook.futureRecommendationReasoning}</p>
                    </div>
                  </div>
                </div>

              </div>
              <PdfFooter pageNumber={5} totalPages={6} timestamp={data.createdAt} />
            </div>

            {/* Page 6: Latest News, Grounding & AI Reasoning */}
            <div className="pdf-page bg-white" style={pdfPageStyle}>
              <PdfHeader companyName={data.company} reportId={reportId} />
              
              <div className="flex-1 flex flex-col justify-between py-1">
                {/* News Section */}
                <div className="space-y-3">
                  <h3 className="text-[18px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-1 flex items-center gap-1.5">
                    Market Intelligence & News Flow
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {(data.news || []).slice(0, 3).map((n, idx) => {
                      const sentimentColors = {
                        positive: "bg-emerald-100 text-[#16A34A] border-emerald-300",
                        neutral: "bg-zinc-100 text-[#4B5563] border-zinc-300",
                        negative: "bg-rose-100 text-[#DC2626] border-rose-300"
                      };
                      return (
                        <div key={idx} className="border border-[#D1D5DB] p-3 rounded-xl bg-white shadow-sm flex flex-col justify-between h-[155px]">
                          <div className="space-y-1">
                            <div className="flex justify-between items-start gap-1">
                              <span className="text-[9.5px] font-bold text-zinc-400 truncate max-w-[70%]">Source: Web News</span>
                              <span className={`text-[8px] px-1.5 py-0.2 font-extrabold uppercase rounded border leading-none ${sentimentColors[n.sentiment] || sentimentColors.neutral}`}>
                                {n.sentiment}
                              </span>
                            </div>
                            <h4 className="font-extrabold text-zinc-800 text-[11.5px] leading-tight line-clamp-2">{n.title}</h4>
                            <p className="text-[10px] text-[#4B5563] font-semibold leading-relaxed line-clamp-4 mt-1">{n.summary || "Summary of recent market details."}</p>
                          </div>
                          <span className="text-[8px] text-zinc-400 font-extrabold mt-2 block">Accessed: {new Date(data.createdAt).toLocaleDateString()}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reference Grounding Sources Table */}
                <div className="space-y-2 mt-2">
                  <h3 className="text-[15px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-1">
                    Reference Grounding Sources
                  </h3>
                  <div className="border border-[#D1D5DB] rounded-xl overflow-hidden bg-white shadow-sm">
                    <table className="min-w-full divide-y divide-[#D1D5DB] text-left text-[11.5px]">
                      <thead className="bg-[#EEF2FF] text-[#1E3A8A]">
                        <tr>
                          <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px] w-1/4">Website Name</th>
                          <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px]">Article Reference Title</th>
                          <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px] w-[18%]">Access Date</th>
                          <th className="px-4 py-2 font-bold uppercase tracking-wider text-[10px] w-[15%]">Link</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200 text-[#4B5563] bg-white font-semibold">
                        {(data.sources || []).slice(0, 3).map((src, idx) => {
                          let domain = "Reference Host";
                          try {
                            domain = new URL(src.url).hostname;
                          } catch (_) {}
                          return (
                            <tr key={idx} className="even:bg-[#F9FAFB]">
                              <td className="px-4 py-2 text-[#2563EB] font-bold truncate max-w-[120px]">{domain}</td>
                              <td className="px-4 py-2 truncate max-w-[280px] text-[#111827]">{src.title}</td>
                              <td className="px-4 py-2 text-zinc-400">{new Date(data.createdAt).toLocaleDateString()}</td>
                              <td className="px-4 py-2"><span className="text-[#2563EB] font-bold cursor-pointer">Open Link</span></td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* AI Reasoning Timeline */}
                <div className="space-y-2 mt-2">
                  <h3 className="text-[15px] font-extrabold text-[#1E3A8A] uppercase tracking-wider border-b border-[#D1D5DB] pb-1">
                    AI Decision Pipeline Process
                  </h3>
                  
                  <div className="grid grid-cols-7 gap-2 items-center text-center">
                    <div className="border border-[#D1D5DB] bg-white p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">① Data</span>
                      <span className="text-[8.5px] text-[#4B5563] mt-0.5 leading-tight block">Aggregating financials</span>
                    </div>
                    <div className="text-[#1E3A8A] font-extrabold text-xs">➔</div>
                    <div className="border border-[#D1D5DB] bg-white p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">② Finance</span>
                      <span className="text-[8.5px] text-[#4B5563] mt-0.5 leading-tight block">Quantitative analysis</span>
                    </div>
                    <div className="text-[#1E3A8A] font-extrabold text-xs">➔</div>
                    <div className="border border-[#D1D5DB] bg-white p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">③ SWOT</span>
                      <span className="text-[8.5px] text-[#4B5563] mt-0.5 leading-tight block">Qualitative matrix</span>
                    </div>
                    <div className="text-[#1E3A8A] font-extrabold text-xs">➔</div>
                    <div className="border border-[#D1D5DB] bg-white p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">④ Industry</span>
                      <span className="text-[8.5px] text-[#4B5563] mt-0.5 leading-tight block">Macro dynamics</span>
                    </div>
                  </div>

                  <div className="flex justify-center my-1 text-[#1E3A8A] font-extrabold text-xs">➔</div>

                  <div className="grid grid-cols-7 gap-2 items-center text-center">
                    <div className="col-span-1"></div>
                    <div className="border border-[#D1D5DB] bg-white p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center col-span-1">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">⑤ News</span>
                      <span className="text-[8.5px] text-[#4B5563] mt-0.5 leading-tight block">Sentiment mapping</span>
                    </div>
                    <div className="text-[#1E3A8A] font-extrabold text-xs col-span-1">➔</div>
                    <div className="border border-[#D1D5DB] bg-white p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center col-span-1">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">⑥ Risk</span>
                      <span className="text-[8.5px] text-[#4B5563] mt-0.5 leading-tight block">Exposure scoring</span>
                    </div>
                    <div className="text-[#1E3A8A] font-extrabold text-xs col-span-1">➔</div>
                    <div className="border border-[#D1D5DB] bg-[#EEF2FF] border-[#B4C6FC] p-2 rounded-xl shadow-sm h-[75px] flex flex-col justify-center items-center col-span-1">
                      <span className="text-[10px] font-extrabold text-[#1E3A8A] block">⑦ Decision</span>
                      <span className="text-[8.5px] text-[#2563EB] font-bold mt-0.5 leading-tight block">Final AI Verdict</span>
                    </div>
                    <div className="col-span-1"></div>
                  </div>
                </div>

                {/* Grounding Disclaimer */}
                <div className="p-3 bg-[#F8FAFC] border border-[#D1D5DB] rounded-xl space-y-1 mt-3">
                  <h5 className="text-[9.5px] font-extrabold text-[#111827] uppercase tracking-wider">Professional Disclaimer</h5>
                  <p className="text-[9.5px] text-[#4B5563] leading-relaxed font-bold">
                    This report was generated using Artificial Intelligence and publicly available information. It is intended only for educational and research purposes. It should not be considered financial advice. Always perform your own research before making investment decisions.
                  </p>
                </div>

              </div>
              <PdfFooter pageNumber={6} totalPages={6} timestamp={data.createdAt} />
            </div>

          </div>
        );
      })()}
    </div>
  );
}
