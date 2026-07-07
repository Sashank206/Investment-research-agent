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
export const runCompanyAnalysis = async (companyName) => {
  const startTime = Date.now();
  console.log(`\n[CompanyService] ▶ Analysis request for: "${companyName}"`);

  // Step 1: Check for recent cached analysis (6 hours)
  const cachedId = await checkRecentAnalysis(companyName, 6);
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
