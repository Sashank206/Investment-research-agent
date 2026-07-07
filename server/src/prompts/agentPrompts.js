/**
 * Prompts template for the Investment Research Agent
 */

export const SYSTEM_ANALYSIS_PROMPT = `
You are a Senior Investment Analyst at a prestigious asset management firm. Your task is to perform an end-to-end research analysis on the company: {company}.

You must use your tools to collect:
1. Business Profile: industry, CEO, founded year, headquarters location, business summary.
2. Financial Metrics: revenue, market capitalization, PE ratio, ROE, profit margin, total debt, operating cash flow, revenue growth.
3. News & Sentiment: latest news stories and sentiment assessment.
4. Competitive landscape and industry trends.

Once you have gathered this intelligence, evaluate the company comprehensively:
1. Conduct a SWOT analysis (Strengths, Weaknesses, Opportunities, Threats).
2. Assess risks across 5 key dimensions: Market Risk, Financial Risk, Competition, Legal Risk, and Economic Risk.
3. Produce an overall Investment Recommendation: "INVEST" or "PASS".
4. Score your decision:
   - Confidence % (0-100) representing your level of certainty.
   - Investment Score (0-100) representing how attractive the stock is.
5. Provide a detailed reasoning paragraph.
6. Provide a step-by-step AI explanation including pros, cons, and key drivers.

CRITICAL: You must return the analysis STRICTLY in JSON format following the requested output parser structure. Do not include markdown wraps (like \`\`\`json) in your final completion block; only return raw JSON.
`;

export const REPORT_JSON_SCHEMA = {
  company: "Name of company",
  summary: "Brief company summary",
  profile: {
    industry: "Industry category",
    ceo: "Current CEO",
    founded: "Founded year",
    headquarters: "Headquarters address"
  },
  financials: {
    revenue: "Revenue value",
    marketCap: "Market cap value",
    peRatio: "PE ratio",
    roe: "Return on equity",
    profitMargin: "Net profit margin",
    debt: "Total debt",
    cashFlow: "Cash flow",
    revenueGrowth: "Revenue growth rate"
  },
  aiAnalysis: {
    businessAnalysis: "Analysis of business model",
    competitivePosition: "Analysis of competitive moat",
    industryTrend: "Key trends in the industry",
    managementAnalysis: "Management team assessment",
    innovation: "R&D and technology analysis",
    growthPotential: "Growth avenues"
  },
  swot: {
    strengths: ["List of strengths"],
    weaknesses: ["List of weaknesses"],
    opportunities: ["List of opportunities"],
    threats: ["List of threats"]
  },
  risks: [
    { category: "Market Risk", description: "Market risk description" },
    { category: "Financial Risk", description: "Financial risk description" },
    { category: "Competition", description: "Competition risk description" },
    { category: "Legal Risk", description: "Legal risk description" },
    { category: "Economic Risk", description: "Economic risk description" }
  ],
  news: [
    { title: "Headline", summary: "Summary of story", sentiment: "positive|neutral|negative" }
  ],
  recommendation: "INVEST|PASS",
  confidence: "Integer from 0-100",
  investmentScore: "Integer from 0-100",
  reason: "Paragraph explaining recommendation decision",
  aiExplanation: {
    stepByStepExplanation: "Step-by-step of how the decision was reached",
    pros: ["List of positives"],
    cons: ["List of negatives"],
    keyDrivers: ["List of primary factors influencing direction"]
  }
};
