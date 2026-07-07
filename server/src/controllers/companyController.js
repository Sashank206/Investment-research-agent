import * as companyService from "../services/companyService.js";

/**
 * POST /api/company/analyze
 * Request Body: { "company": "Company Name" }
 */
export const analyzeCompany = async (req, res, next) => {
  try {
    const { company } = req.body;

    if (!company || typeof company !== "string" || company.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Company name is required and must be a valid string."
      });
    }

    console.log(`Starting analysis for company: ${company.trim()}...`);
    const analysisResult = await companyService.runCompanyAnalysis(company.trim());

    return res.status(200).json({
      success: true,
      data: analysisResult
    });
  } catch (error) {
    next(error);
  }
};
