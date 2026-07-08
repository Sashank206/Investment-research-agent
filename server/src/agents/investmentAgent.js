import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

/**
 * Runs the Gemini Investment Agent with Google Search Grounding natively.
 * 
 * @param {string} companyName 
 * @returns {Promise<object>} Structured investment research output
 */
export const runInvestmentAgent = async (companyName) => {
  const startTime = Date.now();
  console.log(`\n[InvestmentAgent] [${new Date().toISOString()}] Starting real-time analysis for: "${companyName}"`);

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the environment variables.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  
 
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    tools: [{ googleSearch: {} }],
  });

  const prompt = `You are a Senior Investment Analyst at a top-tier asset management firm.

Your task: Perform a REAL-TIME, comprehensive investment research analysis for the company: "${companyName}".

INSTRUCTIONS:
1. Use Google Search to find the LATEST information about this specific company.
2. Gather: current stock price, recent financials, latest news (within the last 7 days), CEO information, and business model.
3. Do NOT use generic or placeholder information. Every fact must be specific to "${companyName}".
4. Return ONLY a valid JSON object matching the requested schema.

REQUIRED JSON SCHEMA (fill every field with real data, no placeholder values, and ensure all arrays are populated):
{
  "company": "${companyName}",
  "summary": "2-3 sentence business summary specific to ${companyName}",
  "profile": {
    "industry": "Specific industry sector",
    "ceo": "Current CEO name",
    "founded": "Year founded",
    "headquarters": "City, Country"
  },
  "financials": {
    "revenue": "Latest annual revenue with currency",
    "marketCap": "Current market capitalization",
    "peRatio": "Current P/E ratio",
    "roe": "Return on equity percentage",
    "profitMargin": "Net profit margin percentage",
    "debt": "Total debt with currency",
    "cashFlow": "Operating cash flow with currency",
    "revenueGrowth": "Year-over-year revenue growth percentage"
  },
  "aiAnalysis": {
    "businessAnalysis": "Analysis of ${companyName}'s specific business model",
    "competitivePosition": "Analysis of ${companyName}'s competitive moat and market position",
    "industryTrend": "Key industry trends affecting ${companyName}",
    "managementAnalysis": "Assessment of ${companyName}'s management team",
    "innovation": "R&D and technology initiatives at ${companyName}",
    "growthPotential": "Specific growth opportunities for ${companyName}"
  },
  "swot": {
    "strengths": ["Strength 1 specific to ${companyName}", "Strength 2", "Strength 3"],
    "weaknesses": ["Weakness 1 specific to ${companyName}", "Weakness 2"],
    "opportunities": ["Opportunity 1 for ${companyName}", "Opportunity 2"],
    "threats": ["Threat 1 to ${companyName}", "Threat 2"]
  },
  "risks": [
    {"category": "Market Risk", "description": "Specific market risk for ${companyName}"},
    {"category": "Competition", "description": "Specific competitive risk for ${companyName}"},
    {"category": "Financial Risk", "description": "Specific financial risk for ${companyName}"},
    {"category": "Regulatory Risk", "description": "Specific regulatory risk for ${companyName}"}
  ],
  "news": [
    {"title": "Recent news headline 1 about ${companyName}", "summary": "Brief summary", "sentiment": "positive"},
    {"title": "Recent news headline 2 about ${companyName}", "summary": "Brief summary", "sentiment": "neutral"},
    {"title": "Recent news headline 3 about ${companyName}", "summary": "Brief summary", "sentiment": "negative"}
  ],
  "recommendation": "INVEST or PASS",
  "confidence": 85,
  "investmentScore": 75,
  "reason": "Detailed reasoning paragraph specific to ${companyName} explaining the recommendation",
  "aiExplanation": {
    "stepByStepExplanation": "Step-by-step explanation of how the recommendation for ${companyName} was reached",
    "pros": ["Pro 1 specific to ${companyName}", "Pro 2", "Pro 3"],
    "cons": ["Con 1 specific to ${companyName}", "Con 2"],
    "keyDrivers": ["Key driver 1 for ${companyName}", "Key driver 2", "Key driver 3"]
  }
}`;

  const MAX_RETRIES = 3;
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`[InvestmentAgent] [${new Date().toISOString()}] Calling Gemini API (attempt ${attempt}/${MAX_RETRIES})...`);

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
        }
      });

      console.log(`[InvestmentAgent] Gemini Response status: SUCCESS`);
      
      let rawText = result.response.text();
      if (!rawText) {
        throw new Error("Gemini returned an empty response.");
      }

      rawText = rawText.trim();

      if (rawText.startsWith("```")) {
        rawText = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
      }

      if (!rawText.startsWith("{")) {
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          rawText = jsonMatch[0];
        } else {
          throw new Error("Gemini response does not contain valid JSON.");
        }
      }
      
      const parsedData = JSON.parse(rawText);

      const groundingChunks = result.response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources = [];
      const seenUrls = new Set();
      
      for (const chunk of groundingChunks) {
        if (chunk.web?.uri) {
          const url = chunk.web.uri;
          const title = chunk.web.title || new URL(url).hostname || "Reference Source";
          if (!seenUrls.has(url)) {
            seenUrls.add(url);
            sources.push({ title, url });
          }
        }
      }

      parsedData.sources = sources;

      const elapsed = Date.now() - startTime;
      console.log(`[InvestmentAgent] ✅ Analysis complete for "${companyName}" in ${elapsed}ms. Found ${sources.length} sources.`);

      return parsedData;

    } catch (err) {
      lastError = err;
      const status = err.status || err.statusCode || 500;
      const msg = err.message || "";
      console.error(`[InvestmentAgent]  Attempt ${attempt} failed with status ${status}: ${msg}`);

    
      if (status === 403 || msg.includes("403") || msg.includes("API key not valid") || msg.includes("401")) {
        throw new Error(`Gemini API key error: ${msg}`);
      }

      if (status === 429 || msg.includes("429") || msg.includes("Resource has been exhausted")) {
        throw new Error("Gemini API rate limit exceeded. Please try again in a few minutes.");
      }

      // Retry if possible for other transient issues (timeouts, network, malformed JSON)
      if (attempt < MAX_RETRIES) {
        const delay = 2000 * attempt;
        console.log(`[InvestmentAgent] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  throw lastError || new Error("Gemini API failed after all retry attempts.");
};
