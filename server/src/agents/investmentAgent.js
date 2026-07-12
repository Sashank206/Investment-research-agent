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

  // Collect all unique available Gemini API keys
  const apiKeys = [];
  if (process.env.GEMINI_API_KEY) apiKeys.push(process.env.GEMINI_API_KEY.trim());
  
  let keyIndex = 2;
  while (process.env[`GEMINI_API_KEY_${keyIndex}`]) {
    const val = process.env[`GEMINI_API_KEY_${keyIndex}`].trim();
    if (val) apiKeys.push(val);
    keyIndex++;
  }
  
  if (process.env.GEMINI_API_KEYS) {
    const splitKeys = process.env.GEMINI_API_KEYS.split(',').map(k => k.trim()).filter(Boolean);
    apiKeys.push(...splitKeys);
  }

  const uniqueApiKeys = [...new Set(apiKeys)].filter(Boolean);
  if (uniqueApiKeys.length === 0) {
    throw new Error("No Gemini API keys found. Please set GEMINI_API_KEY in the environment variables.");
  }

  console.log(`[InvestmentAgent] Loaded ${uniqueApiKeys.length} Gemini API keys for fallback support.`);

  const prompt = `You are a Senior Investment Analyst at a top-tier asset management firm.

Your task: Perform a REAL-TIME, comprehensive investment research analysis for the company: "${companyName}".

INSTRUCTIONS:
1. Use Google Search to find the LATEST information about this specific company.
2. Gather: current stock price, recent financials, latest news (within the last 7 days), CEO information, and business model.
3. Do NOT use generic or placeholder information. Every fact must be specific to "${companyName}".
4. Return ONLY a valid JSON object matching the requested schema.
5. The 'recommendation' field MUST be strictly either 'INVEST' or 'PASS'. If you believe 'HOLD' is the most appropriate action, you MUST output 'PASS' as the recommendation, and in the 'reason' field, explain that it is currently a hold/waiting for better entry or conditions. Do NOT output 'HOLD' under any circumstances.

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
    "revenue": "Latest annual revenue (keep under 40 characters, e.g. '$385.7B')",
    "marketCap": "Current market cap (keep under 40 characters, e.g. '$3.2T')",
    "peRatio": "Current P/E ratio (keep under 40 characters, e.g. '34.5')",
    "roe": "Return on equity % (keep under 40 characters, e.g. '45.2%')",
    "profitMargin": "Net profit margin % (keep under 40 characters, e.g. '28.1%')",
    "debt": "Total debt (keep under 40 characters, e.g. '$85B')",
    "cashFlow": "Operating cash flow (keep under 40 characters, e.g. '$110B')",
    "revenueGrowth": "YoY revenue growth % (keep under 40 characters, e.g. '12.5%')"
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
  },
  "aiFutureOutlook": {
    "shortTermOutlook": "Expected company performance, revenue expectations, market conditions, growth possibilities, and near-term risks in the next 6-12 months.",
    "mediumTermOutlook": "Expansion opportunities, product roadmap, AI adoption, technology development, profitability outlook, and competitive position in the next 1-3 years.",
    "longTermOutlook": "Future business potential, industry leadership, innovation, sustainability, long-term risks, and expected future position in the next 3-10 years.",
    "growthOpportunities": [
      "Specific growth opportunity 1",
      "Specific growth opportunity 2",
      "Specific growth opportunity 3",
      "Specific growth opportunity 4",
      "Specific growth opportunity 5"
    ],
    "futureChallenges": [
      "Specific future challenge 1",
      "Specific future challenge 2",
      "Specific future challenge 3",
      "Specific future challenge 4",
      "Specific future challenge 5"
    ],
    "futureGrowthScore": 91,
    "futureGrowthRating": "★★★★☆ (Use star characters representing a rating out of 5: e.g. ★★★★★, ★★★★☆, ★★★☆☆, ★★☆☆☆, ★☆☆☆☆)",
    "futureGrowthRatingExplanation": "Detailed explanation of why this rating was given",
    "futureRecommendation": "One of: Excellent Future Potential, Strong Future Potential, Moderate Future Potential, Weak Future Potential, Very Weak Future Potential",
    "futureRecommendationReasoning": "Detailed explanation of the reasoning behind this future potential classification",
    "futureBusinessOutlookTable": {
      "revenueOutlook": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining",
      "profitabilityOutlook": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining",
      "innovationOutlook": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining",
      "marketExpansion": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining",
      "competitivePosition": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining",
      "industryOutlook": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining",
      "riskOutlook": "One of: Positive, Neutral, Negative, Increasing, Stable, Declining"
    },
    "valuationProjections": {
      "currentPriceEstimate": "Estimated or fetched current stock price with currency",
      "year1Target": "Estimated stock price or growth multiplier in 1 year, e.g. $150 (+15%)",
      "year1Reasoning": "Reasoning for 1-year target based on short-term outlook",
      "year3Target": "Estimated stock price or growth multiplier in 3 years, e.g. $200 (+50%)",
      "year3Reasoning": "Reasoning for 3-year target based on medium-term outlook",
      "year5Target": "Estimated stock price or growth multiplier in 5 years, e.g. $300 (+130%)",
      "year5Reasoning": "Reasoning for 5-year target based on long-term outlook",
      "scenarios": {
        "optimistic": "Projected valuation range or target price under optimistic assumptions (high growth, low inflation, successful products)",
        "base": "Projected valuation range or target price under base assumptions (normal growth, stable market conditions)",
        "pessimistic": "Projected valuation range or target price under pessimistic assumptions (high inflation, heavy competition, supply issues)"
      }
    }
  },
  "aiInsights": {
    "mostImportantStrength": "The single most important strength of the company.",
    "primaryOpportunity": "The primary growth opportunity.",
    "biggestRisk": "The single biggest risk factor.",
    "hiddenThreat": "A subtle or hidden threat that is not immediately obvious.",
    "competitiveAdvantage": "The company's primary competitive advantage (moat).",
    "keyTakeaway": "The ultimate key takeaway for an investor."
  }
}`;

  const MAX_RETRIES = Math.max(3, uniqueApiKeys.length * 2);
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const keyIdx = (attempt - 1) % uniqueApiKeys.length;
    const currentApiKey = uniqueApiKeys[keyIdx];

    try {
      console.log(`[InvestmentAgent] [${new Date().toISOString()}] Calling Gemini API (attempt ${attempt}/${MAX_RETRIES}) using key index ${keyIdx}...`);

      const genAI = new GoogleGenerativeAI(currentApiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-3.5-flash",
        tools: [{ googleSearch: {} }],
      });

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
      console.error(`[InvestmentAgent] Attempt ${attempt} failed with status ${status}: ${msg}`);

      if (attempt < MAX_RETRIES) {
        const nextKeyIdx = attempt % uniqueApiKeys.length;
        if (nextKeyIdx === keyIdx) {
          // Delay if we are reusing the same key
          const delay = 2000 * Math.ceil(attempt / uniqueApiKeys.length);
          console.log(`[InvestmentAgent] Same API key (index ${keyIdx}) will be reused. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          // Immediately try the next key if rotating
          console.log(`[InvestmentAgent] Rotating to the next API key (index ${nextKeyIdx}). Retrying immediately...`);
        }
      }
    }
  }

  throw lastError || new Error("Gemini API failed after all retry attempts.");
};
