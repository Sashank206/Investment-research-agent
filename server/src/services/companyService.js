import { runInvestmentAgent } from "../agents/investmentAgent.js";
import { addReportToDb, checkRecentAnalysis, fetchReportById } from "./historyService.js";
import { searchCompany } from "./tavilyService.js";

// In-memory registry to track running analysis tasks and prevent concurrent duplicate calls.
const activeAnalyses = new Map();

/**
 * Utility to output metrics log
 */
const logMetrics = (companyName, cacheStatus, tavilyTime, numResults, geminiTime, providerUsed, totalTime) => {
  console.log(`
==================================================
[CompanyAnalysis Metrics]
--------------------------------------------------
Company Name:             ${companyName}
Cache Status:             ${cacheStatus}
Tavily Search Time:       ${tavilyTime ? `${tavilyTime}ms` : "N/A"}
Number of Search Results: ${numResults}
Gemini Processing Time:   ${geminiTime ? `${geminiTime}ms` : "N/A"}
Provider Used:            ${providerUsed}
Total Execution Time:     ${totalTime}ms
==================================================
`);
};

/**
 * Orchestrates company research:
 * 1. Checks if company was analyzed recently (cache hit → return DB record)
 * 2. If Cache Miss:
 *    a. Executes Tavily search API to retrieve real-time company info.
 *    b. Passes compiled Tavily context to Gemini AI (acting as pure reasoning engine).
 * 3. Falls back to Gemini Search Grounding if Tavily fails.
 * 4. Falls back to any historical cache in DB if both Tavily and Gemini fail.
 * 5. Saves data to MySQL and returns full structured report.
 *
 * @param {string} companyName
 * @returns {Promise<object>}
 */
export const runCompanyAnalysis = async (companyName) => {
  const startTime = Date.now();
  const normalizedCompany = companyName.trim().toLowerCase();

  // Step 0: Check if there's already an active analysis running for this company
  if (activeAnalyses.has(normalizedCompany)) {
    console.log(`[CompanyService] ⏳ Re-using existing active analysis promise for: "${companyName}" to avoid duplicate API calls.`);
    return activeAnalyses.get(normalizedCompany);
  }

  // Wrap the core logic in a function so we can cache the promise
  const performAnalysis = async () => {
    // Step 1: Check for recent cached analysis (default to 24 hours to preserve API rate limits)
    const cacheDuration = process.env.CACHE_DURATION_HOURS
      ? parseInt(process.env.CACHE_DURATION_HOURS, 10)
      : 24;

    console.log(`\n[CompanyService] Analysis request for: "${companyName}" (Cache duration: ${cacheDuration}h)`);

    const cachedId = await checkRecentAnalysis(companyName, cacheDuration);
    if (cachedId) {
      console.log(`[CompanyService] Cache HIT — returning report ID ${cachedId} from MySQL.`);
      const cached = await fetchReportById(cachedId);
      if (cached) {
        const totalTime = Date.now() - startTime;
        console.log(`[CompanyService] ✅ Served from cache in ${totalTime}ms`);
        
        // Log metrics for Cache Hit
        logMetrics(companyName, "Cache Hit", 0, 0, 0, "MySQL Cache", totalTime);
        return cached;
      }
    }

    // Step 2: Cache miss — execute pipeline
    console.log(`[CompanyService] Cache MISS — starting research pipeline...`);
    
    let cacheStatus = "Cache Miss";
    let tavilyTime = 0;
    let numResults = 0;
    let geminiTime = 0;
    let providerUsed = "N/A";
    
    let tavilyContext = null;
    let tavilySources = null;

    // A. Perform Tavily Search
    try {
      console.log(`[CompanyService] Querying Tavily Search API...`);
      const tavilyRes = await searchCompany(companyName);
      tavilyTime = tavilyRes.searchTime;
      numResults = tavilyRes.results.length;
      
      // Map sources
      tavilySources = tavilyRes.results.map(r => ({ title: r.title, url: r.url }));
      
      // Compile context
      tavilyContext = tavilyRes.results.map((r, i) => {
        return `Source [${i + 1}]: ${r.title}\nURL: ${r.url}\nContent: ${r.content}`;
      }).join("\n\n");
      
      console.log(`[CompanyService] Tavily search completed successfully. Found ${numResults} unique results in ${tavilyTime}ms.`);
    } catch (tavilyError) {
      console.error(`[CompanyService] ❌ Tavily Search failed:`, tavilyError.message);
      tavilyTime = 0;
      numResults = 0;
      // Tavily failed. Fallback to Gemini Google Search Grounding will be triggered (tavilyContext remains null)
    }

    // B. Invoke Gemini Agent
    let agentOutput;
    const geminiStartTime = Date.now();
    try {
      if (tavilyContext) {
        console.log(`[CompanyService] Invoking Gemini with Tavily context (no Search Grounding)...`);
        agentOutput = await runInvestmentAgent(companyName, tavilyContext, tavilySources);
      } else {
        console.log(`[CompanyService] Tavily unavailable. Falling back to native Gemini Google Search Grounding...`);
        agentOutput = await runInvestmentAgent(companyName, null, null);
      }
      geminiTime = agentOutput.geminiTime || (Date.now() - geminiStartTime);
      providerUsed = agentOutput.providerUsed || "Gemini Search Grounding";
    } catch (agentError) {
      console.error(`[CompanyService] ❌ Agent execution failed:`, agentError.message);
      
      // C. Final Fallback: Retrieve any historical report from DB regardless of cache duration
      console.log(`[CompanyService] Attempting to retrieve historical cached report as a final fallback...`);
      const fallbackCachedId = await checkRecentAnalysis(companyName, 24 * 365 * 10); // 10 years duration
      if (fallbackCachedId) {
        console.log(`[CompanyService] Found historical report ID ${fallbackCachedId}. Returning cached data.`);
        const cachedReport = await fetchReportById(fallbackCachedId);
        if (cachedReport) {
          const totalTime = Date.now() - startTime;
          logMetrics(companyName, cacheStatus, tavilyTime, numResults, Date.now() - geminiStartTime, "MySQL Cache (Fallback)", totalTime);
          return cachedReport;
        }
      }
      
      throw new Error(`Failed to analyze company "${companyName}". Tavily search, Gemini grounding, and historical cache were all unavailable.`);
    }

    // Step 3: Save to MySQL (full transaction)
    const reportId = await addReportToDb(agentOutput.reportData);

    // Step 4: Fetch the structured report back from DB (normalized form)
    const finalReport = await fetchReportById(reportId);

    const totalTime = Date.now() - startTime;
    console.log(`[CompanyService] ✅ Analysis complete in ${totalTime}ms`);
    
    // Log metrics for Cache Miss success
    logMetrics(companyName, cacheStatus, tavilyTime, numResults, geminiTime, providerUsed, totalTime);
    
    return finalReport;
  };

  const promise = performAnalysis();
  activeAnalyses.set(normalizedCompany, promise);

  try {
    return await promise;
  } finally {
    // Clean up active analyses map once the promise is settled
    activeAnalyses.delete(normalizedCompany);
  }
};
