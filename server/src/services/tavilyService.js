import dotenv from "dotenv";

dotenv.config();

/**
 * Helper to perform fetch with a timeout
 * @param {string} url 
 * @param {object} options 
 * @param {number} timeout 
 * @returns {Promise<Response>}
 */
const fetchWithTimeout = async (url, options, timeout = 10000) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
};

/**
 * Searches Tavily for information regarding a specific company.
 * Executes queries in parallel for maximum coverage and speed.
 * 
 * @param {string} companyName 
 * @returns {Promise<{results: Array<{title: string, url: string, content: string}>, searchTime: number}>}
 */
export const searchCompany = async (companyName) => {
  const tavilyApiKey = process.env.TAVILY_API_KEY ? process.env.TAVILY_API_KEY.trim() : "";
  if (!tavilyApiKey) {
    throw new Error("TAVILY_API_KEY is not defined in the environment.");
  }

  // Define targeted queries to retrieve relevant company info as required
  const queries = [
    `"${companyName}" company overview CEO headquarters industry competitors management`,
    `"${companyName}" financial performance quarterly results revenue market capitalization investor relations`,
    `"${companyName}" latest news recent developments growth opportunities risks innovation`
  ];

  const searchSingleQuery = async (query) => {
    try {
      const response = await fetchWithTimeout("https://api.tavily.com/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tavilyApiKey}`
        },
        body: JSON.stringify({
          query: query,
          search_depth: "basic",
          max_results: 5,
          include_answer: false,
          include_raw_content: false
        })
      }, 10000); // 10s timeout per query

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Tavily HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      return data.results || [];
    } catch (err) {
      console.error(`[TavilyService] Query failed "${query}":`, err.message);
      throw err;
    }
  };

  const startTime = Date.now();
  // Fetch queries in parallel
  const allResultsArray = await Promise.all(queries.map(q => searchSingleQuery(q)));
  const searchTime = Date.now() - startTime;

  // Flatten and de-duplicate by URL to prevent redundant tokens and duplicates
  const seenUrls = new Set();
  const uniqueResults = [];
  
  for (const resultsList of allResultsArray) {
    for (const res of resultsList) {
      if (res && res.url) {
        if (!seenUrls.has(res.url)) {
          seenUrls.add(res.url);
          uniqueResults.push({
            title: res.title || "Reference Source",
            url: res.url,
            content: res.content || ""
          });
        }
      }
    }
  }

  return {
    results: uniqueResults,
    searchTime
  };
};
