import pool from "../config/db.js";

/**
 * Checks if a company was analyzed recently (within the specified duration).
 * If found, returns the report ID to avoid redundant API calls.
 * 
 * @param {string} companyName 
 * @param {number} durationInHours 
 * @returns {Promise<number|null>}
 */
export const checkRecentAnalysis = async (companyName, durationInHours = 24) => {
  const normalizedSearch = (companyName || "").trim().toLowerCase();
  console.log(`[HistoryService] Checking database for recent analysis of: ${normalizedSearch}`);
  try {
    if (!pool) {
      console.warn("[HistoryService] DB Pool not available. Skipping cache check.");
      return null;
    }
    const [rows] = await pool.query(`
      SELECT r.id
      FROM reports r
      JOIN companies c ON r.company_id = c.id
      WHERE LOWER(TRIM(c.name)) = ? AND r.created_at > DATE_SUB(UTC_TIMESTAMP(), INTERVAL ? HOUR)
      ORDER BY r.created_at DESC
      LIMIT 1
    `, [normalizedSearch, durationInHours]);

    if (rows.length > 0) {
      return rows[0].id;
    }
    return null;
  } catch (error) {
    console.error("[HistoryService] Error checking recent analysis:", error);
    return null; // Fallback to normal execution if db call fails
  }
};

/**
 * Fetches high-level summary of all past reports from the database.
 * 
 * @returns {Promise<Array>} List of report summaries
 */
export const fetchHistory = async () => {
  console.log("[HistoryService] Fetching history from MySQL DB...");
  try {
    if (!pool) {
      console.warn("[HistoryService] DB Pool not available. Returning empty history.");
      return [];
    }
    const [rows] = await pool.query(`
      SELECT r.id, c.name AS company, r.recommendation, r.confidence, r.investment_score AS investmentScore, r.created_at AS createdAt
      FROM reports r
      JOIN companies c ON r.company_id = c.id
      ORDER BY r.created_at DESC
    `);
    return rows;
  } catch (error) {
    console.error("[HistoryService] Error fetching history:", error);
    throw error;
  }
};

/**
 * Fetches details of a single report by ID.
 * 
 * @param {string|number} id 
 * @returns {Promise<object|null>} The parsed report data structure
 */
export const fetchReportById = async (id) => {
  console.log(`[HistoryService] Fetching report details for ID: ${id}`);
  try {
    if (!pool) {
      console.warn("[HistoryService] DB Pool not available.");
      return null;
    }
    const [reportRows] = await pool.query(`
      SELECT r.id, c.name AS company, c.summary, c.industry, c.ceo, c.founded, c.headquarters,
             r.recommendation, r.confidence, r.investment_score AS investmentScore, r.reason, r.ai_explanation AS aiExplanation, r.created_at AS createdAt
      FROM reports r
      JOIN companies c ON r.company_id = c.id
      WHERE r.id = ?
    `, [parseInt(id, 10)]);

    if (reportRows.length === 0) return null;
    const r = reportRows[0];

    // Fetch financial metrics
    const [finRows] = await pool.query(`
      SELECT revenue, market_cap AS marketCap, pe_ratio AS peRatio, roe, profit_margin AS profitMargin, debt, cash_flow AS cashFlow, revenue_growth AS revenueGrowth
      FROM financial_metrics
      WHERE report_id = ?
    `, [parseInt(id, 10)]);
    const financials = finRows[0] || {};

    // Fetch SWOT
    const [swotRows] = await pool.query(`
      SELECT type, point
      FROM swot_analysis
      WHERE report_id = ?
    `, [parseInt(id, 10)]);

    const swot = { strengths: [], weaknesses: [], opportunities: [], threats: [] };
    swotRows.forEach(row => {
      if (row.type === 'strength') swot.strengths.push(row.point);
      else if (row.type === 'weakness') swot.weaknesses.push(row.point);
      else if (row.type === 'opportunity') swot.opportunities.push(row.point);
      else if (row.type === 'threat') swot.threats.push(row.point);
    });

    // Fetch Risks
    const [riskRows] = await pool.query(`
      SELECT risk_type AS category, description
      FROM risks
      WHERE report_id = ?
    `, [parseInt(id, 10)]);

    // Fetch News
    const [newsRows] = await pool.query(`
      SELECT title, summary, sentiment
      FROM news
      WHERE report_id = ?
    `, [parseInt(id, 10)]);

    // Parse the stored aiAnalysis and aiExplanation fields
    const explanationData = r.aiExplanation || {};

    return {
      id: r.id,
      company: r.company,
      summary: r.summary,
      profile: {
        industry: r.industry,
        ceo: r.ceo,
        founded: r.founded,
        headquarters: r.headquarters
      },
      financials,
      swot,
      risks: riskRows,
      news: newsRows,
      recommendation: r.recommendation,
      confidence: r.confidence,
      investmentScore: r.investmentScore,
      reason: r.reason,
      aiAnalysis: explanationData.aiAnalysis || {},
      aiExplanation: explanationData.aiExplanation || {},
      sources: explanationData.sources || [],
      aiFutureOutlook: explanationData.aiFutureOutlook || null,
      aiInsights: explanationData.aiInsights || null,
      createdAt: r.createdAt
    };
  } catch (error) {
    console.error(`[HistoryService] Error fetching report ID ${id}:`, error);
    throw error;
  }
};

/**
 * Removes a report record from the database.
 * 
 * @param {string|number} id 
 * @returns {Promise<boolean>} True if deleted successfully
 */
export const removeReportById = async (id) => {
  console.log(`[HistoryService] Removing report ID: ${id}`);
  try {
    if (!pool) return false;
    const [result] = await pool.query("DELETE FROM reports WHERE id = ?", [parseInt(id, 10)]);
    return result.affectedRows > 0;
  } catch (error) {
    console.error(`[HistoryService] Error deleting report ID ${id}:`, error);
    throw error;
  }
};

/**
 * Adds a report record to the database inside a transaction.
 * 
 * @param {object} reportData 
 * @returns {Promise<number>} The inserted report's ID
 */
export const addReportToDb = async (reportData) => {
  console.log(`[HistoryService] Saving report for: ${reportData.company} to MySQL...`);
  if (!pool) {
    console.warn("[HistoryService] DB Pool not available. Report will not be saved.");
    return 0;
  }
  const connection = await pool.getConnection();
  await connection.beginTransaction();

  try {
    // 1. Insert or update the company profile
    const [companyRows] = await connection.query(
      "SELECT id FROM companies WHERE name = ?",
      [reportData.company]
    );

    let companyId;
    if (companyRows.length > 0) {
      companyId = companyRows[0].id;
      await connection.query(
        "UPDATE companies SET industry = ?, ceo = ?, founded = ?, headquarters = ?, summary = ?, updated_at = UTC_TIMESTAMP() WHERE id = ?",
        [
          reportData.profile?.industry || null,
          reportData.profile?.ceo || null,
          reportData.profile?.founded || null,
          reportData.profile?.headquarters || null,
          reportData.summary || null,
          companyId
        ]
      );
    } else {
      const [insertCompanyResult] = await connection.query(
        "INSERT INTO companies (name, industry, ceo, founded, headquarters, summary, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(), UTC_TIMESTAMP())",
        [
          reportData.company,
          reportData.profile?.industry || null,
          reportData.profile?.ceo || null,
          reportData.profile?.founded || null,
          reportData.profile?.headquarters || null,
          reportData.summary || null
        ]
      );
      companyId = insertCompanyResult.insertId;
    }

    // 2. Insert the report
    const aiExplanationData = {
      aiAnalysis: reportData.aiAnalysis || {},
      aiExplanation: reportData.aiExplanation || {},
      sources: reportData.sources || [],
      aiFutureOutlook: reportData.aiFutureOutlook || null,
      aiInsights: reportData.aiInsights || null
    };

    const [insertReportResult] = await connection.query(
      "INSERT INTO reports (company_id, recommendation, confidence, investment_score, reason, ai_explanation, created_at) VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP())",
      [
        companyId,
        reportData.recommendation || "PASS",
        reportData.confidence || 0,
        reportData.investmentScore || 0,
        reportData.reason || "",
        JSON.stringify(aiExplanationData)
      ]
    );
    const reportId = insertReportResult.insertId;

    // 3. Insert financial metrics (Truncate to 50 chars to prevent SQL VARCHAR(50) column overflow)
    const fin = reportData.financials || {};
    const t = (val) => val && typeof val === "string" ? val.slice(0, 50) : val;
    await connection.query(
      "INSERT INTO financial_metrics (company_id, report_id, revenue, market_cap, pe_ratio, roe, profit_margin, debt, cash_flow, revenue_growth) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        companyId,
        reportId,
        t(fin.revenue) || null,
        t(fin.marketCap) || null,
        t(fin.peRatio) || null,
        t(fin.roe) || null,
        t(fin.profitMargin) || null,
        t(fin.debt) || null,
        t(fin.cashFlow) || null,
        t(fin.revenueGrowth) || null
      ]
    );

    // 4. Insert SWOT points
    const swot = reportData.swot || {};
    const swotTypes = ['strengths', 'weaknesses', 'opportunities', 'threats'];
    const dbTypes = {
      strengths: 'strength',
      weaknesses: 'weakness',
      opportunities: 'opportunity',
      threats: 'threat'
    };

    for (const type of swotTypes) {
      const points = swot[type] || [];
      for (const point of points) {
        await connection.query(
          "INSERT INTO swot_analysis (report_id, type, point) VALUES (?, ?, ?)",
          [reportId, dbTypes[type], point]
        );
      }
    }

    // 5. Insert risks
    const risks = reportData.risks || [];
    for (const r of risks) {
      await connection.query(
        "INSERT INTO risks (report_id, risk_type, description) VALUES (?, ?, ?)",
        [reportId, r.category || 'Unknown', r.description || '']
      );
    }

    // 6. Insert news
    const news = reportData.news || [];
    for (const n of news) {
      await connection.query(
        "INSERT INTO news (report_id, title, summary, sentiment) VALUES (?, ?, ?, ?)",
        [reportId, n.title || '', n.summary || '', n.sentiment || 'neutral']
      );
    }

    // 7. Insert to search history
    await connection.query(
      "INSERT INTO search_history (query, created_at) VALUES (?, UTC_TIMESTAMP())",
      [reportData.company]
    );

    await connection.commit();
    console.log(`[HistoryService] Saved report ID ${reportId} to MySQL database for: ${reportData.company}`);
    return reportId;
  } catch (err) {
    await connection.rollback();
    console.error("❌ MySQL Transaction failed, rolled back:", err);
    throw err;
  } finally {
    connection.release();
  }
};
