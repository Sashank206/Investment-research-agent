import { runInvestmentAgent } from "../agents/investmentAgent.js";
import { addReportToDb, checkRecentAnalysis, fetchReportById } from "./historyService.js";

/**
 * Orchestrates company research:
 * 1. Checks if company was analyzed in last 6 hours (cache hit → return DB record)
 * 2. Runs the Gemini agent with Google Search Grounding
 * 3. Saves all data to MySQL in a transaction
 * 4. Returns the full structured report
 *
 * @param {string} companyName
 * @returns {Promise<object>}
 */
// In-memory registry to track running analysis tasks and prevent concurrent duplicate calls.
const activeAnalyses = new Map();

/**
 * Orchestrates company research:
 * 1. Checks if company was analyzed recently (cache hit → return DB record)
 * 2. Runs the Gemini agent with Google Search Grounding
 * 3. Saves all data to MySQL in a transaction
 * 4. Returns the full structured report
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
        console.log(`[CompanyService] ✅ Served from cache in ${Date.now() - startTime}ms`);
        return cached;
      }
    }

    // Step 2: Cache miss — invoke Gemini agent
    console.log(`[CompanyService] Cache MISS — invoking Gemini agent...`);
    const agentOutput = await runInvestmentAgent(companyName);

    // Step 3: Save to MySQL (full transaction)
    const reportId = await addReportToDb(agentOutput);

    // Step 4: Fetch the structured report back from DB (normalized form)
    const finalReport = await fetchReportById(reportId);

    console.log(`[CompanyService] ✅ Analysis complete in ${Date.now() - startTime}ms`);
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

