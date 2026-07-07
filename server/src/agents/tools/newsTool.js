import { tool } from "@langchain/core/tools";
import { z } from "zod";

// A LangChain tool to gather company latest news
export const newsTool = tool(
  async ({ company }) => {
    console.log(`[News Tool] Querying news articles for: ${company}`);
    // Will run search API / news scraping in Phase 4.
    return JSON.stringify([
      {
        title: `${company} beats quarterly profit estimates`,
        summary: "The company reported higher-than-expected earnings due to pricing power and cost controls.",
        sentiment: "positive"
      },
      {
        title: `Analysts adjust price targets for ${company}`,
        summary: "Several Wall Street analysts modified their forecasts following the recent earnings call.",
        sentiment: "neutral"
      }
    ]);
  },
  {
    name: "fetch_company_news",
    description: "Queries recent news headlines and summaries for a given company, along with initial sentiment estimates.",
    schema: z.object({
      company: z.string().describe("The name of the company to search news for.")
    })
  }
);
