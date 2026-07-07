import { tool } from "@langchain/core/tools";
import { z } from "zod";

// A LangChain tool to gather company business profile information
export const researchTool = tool(
  async ({ company }) => {
    console.log(`[Research Tool] Querying information for: ${company}`);
    // Will run google search / wikipedia / company api queries in Phase 4.
    return JSON.stringify({
      company,
      summary: `${company} is a leading entity in its industry sector.`,
      industry: "Information Technology",
      ceo: "Jane Doe",
      founded: "2015",
      headquarters: "New York, NY"
    });
  },
  {
    name: "research_company",
    description: "Gathers company profile details, including industry, CEO, founding date, headquarters, and general business summary.",
    schema: z.object({
      company: z.string().describe("The name of the company to research.")
    })
  }
);
