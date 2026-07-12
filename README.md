# AI Investment Research Agent

A full-stack, AI-powered Investment Research Agent designed to analyze companies in real-time and provide data-backed recommendations (strictly **INVEST** or **PASS**). The agent retrieves live stock, financial, news, and business data using Google Search Grounding, caches the findings locally in MySQL, and visualizes the results dynamically.

---

## 🚀 Overview

This application acts as a Senior Investment Analyst at an asset management firm. Users provide a company name, and the agent:
1. Conducts real-time market and news research.
2. Formulates key financial metrics, SWOT, risks, and projections.
3. Decides on an investment action (`INVEST` or `PASS`) with deep logical reasoning.
4. Generates dynamic UI charts, outlook tables, and details the recommendation step-by-step.

---

## 🛠️ Tech Stack

- **Frontend**: React.js (Vite) + Tailwind CSS (v4) + Recharts + Lucide Icons
- **Backend**: Node.js + Express (ES Modules)
- **AI Framework**: LangChain.js (`@langchain/google-genai` + Gemini 2.5 Flash)
- **Search Tooling**: Gemini Google Search Grounding
- **Database**: MySQL (relational caching of companies and historical analysis reports)

---

## ⚙️ How to Run It

### Prerequisites
- Node.js (v18+)
- MySQL Database

### Backend Setup
1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `server/` folder with the following keys:
   ```env
   PORT=5000
   MYSQL_PUBLIC_URL=mysql://<username>:<password>@<host>:<port>/<database>
   GEMINI_API_KEY=your_gemini_api_key_1
   GEMINI_API_KEY_2=your_gemini_api_key_2
   GEMINI_API_KEY_3=your_gemini_api_key_3
   CACHE_DURATION_HOURS=24
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the `client/` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `client/` folder:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Run the React application:
   ```bash
   npm run dev
   ```

---

## 🧠 How It Works & Architecture

```mermaid
graph TD
    A[Client UI] -->|1. Request Analysis| B[Express server]
    B -->|2. Check Cache | C[(MySQL Cache)]
    C -->|Hit < 24 hrs| D[Return Stored Report]
    C -->|Miss > 24 hrs| E[LangChain Gemini Agent]
    E -->|3. Web Search Grounding| F[Google Search]
    F -->|4. Live Context| E
    E -->|5. Structured Analysis| B
    B -->|6. Save Transaction| C
    B -->|7. Return Report| A
```

### 1. Request Flow & Cache Strategy
- Before invoking external LLM models, the server checks the MySQL database for existing reports of the company.
- **Cache Hit**: If a report was created within `CACHE_DURATION_HOURS` (default: 24h), the server returns the cached report directly. This preserves API key credits.
- **Cache Miss**: If no cached report is found, the server invokes the LangChain Agent.

### 2. Multi-Key Fallback & Rotation Logic
To prevent API failures due to credit exhaustion on the Gemini free tier, the backend collects all available keys in `.env` (`GEMINI_API_KEY`, `GEMINI_API_KEY_2`, etc.) and performs **key rotation** on each retry attempt. If a key fails (rate-limit, invalid key, etc.), the agent immediately falls back to the next key.

---

## ⚖️ Key Decisions & Trade-Offs

- **LangChain.js / Google GenAI SDK**: 
  - *Decision*: We integrated `@langchain/google-genai` to align with the production AI stack. 
  - *Reasoning*: Offers standardized wrappers for prompts, structured output, and native Google search grounding integration.
- **Relational Caching (MySQL)**: 
  - *Decision*: Storing structured JSON outputs normalized in relational schemas (`reports`, `companies`, `financial_metrics`, `swot_analysis`, `risks`, `news`).
  - *Reasoning*: Normalizing these collections enables standard relational queries and analytics rather than parsing raw text blobs.
- **Dynamic Key Rotation**:
  - *Decision*: Implementing key rotation at the execution level instead of a manual shell process.
  - *Reasoning*: Automates fallback natively within application runtime for maximum uptime.

---

## 📄 Example Runs

The agent responds with a complete JSON payload structured as follows:

```json
{
  "company": "Apple",
  "summary": "Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories...",
  "profile": {
    "industry": "Technology / Consumer Electronics",
    "ceo": "Tim Cook",
    "founded": "1976",
    "headquarters": "Cupertino, California"
  },
  "financials": {
    "revenue": "$385.7B",
    "marketCap": "$3.2T",
    "peRatio": "34.5",
    "roe": "45.2%"
  },
  "recommendation": "PASS",
  "confidence": 85,
  "investmentScore": 75,
  "reason": "Apple represents an incredibly stable ecosystem, but its premium valuation suggests caution...",
  "sources": [
    { "title": "Apple Financial Results", "url": "https://www.apple.com/newsroom/" }
  ]
}
```

---

## 🔮 What We Would Improve With More Time

1. **Multi-Agent Collaboration**: Use LangGraph.js to construct a pipeline where one agent searches the web, another analyzes financial statements, and a third synthesizes the final evaluation.
2. **Premium Financial APIs**: Integrate with premium platforms (e.g. Alpha Vantage, Yahoo Finance, SEC Edgar) for real-time, official quantitative calculations to supplement search grounding.
3. **Automated Export & PDF Reports**: Generate styled print-ready PDFs of the reports that can be exported or emailed automatically.
