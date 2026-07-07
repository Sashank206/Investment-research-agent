import { tool } from "@langchain/core/tools";
import { z } from "zod";

// A LangChain tool to gather company financial metrics
export const financeTool = tool(
  async ({ company }) => {
    console.log(`[Finance Tool] Querying financial metrics for: ${company}`);
    // Will run finance api / web scraper queries in Phase 4.
    return JSON.stringify({
      company,
      revenue: "$15.4B",
      marketCap: "$92.1B",
      peRatio: "25.2",
      roe: "19.5%",
      profitMargin: "14.8%",
      debt: "$2.9B",
      cashFlow: "$3.1B",
      revenueGrowth: "11.2%"
    });
  },
  {
    name: "fetch_financial_metrics",
    description: "Fetches key financial metrics for a given company, including revenue, market capitalization, PE ratio, ROE, profit margin, debt, cash flow, and revenue growth.",
    schema: z.object({
      company: z.string().describe("The name of the company to query financial metrics for.")
    })
  }
);
