# FinSight AI: Enterprise-Grade Investment Research Agent

[![Node.js](https://img.shields.io/badge/Node.js-v18%2B-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-v19.0-blue.svg)](https://react.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4.0-38bdf8.svg)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-v8.0-orange.svg)](https://www.mysql.com/)
[![LLM-Grounding](https://img.shields.io/badge/LLM-Gemini--3.5--Flash-red.svg)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

FinSight AI is an autonomous, full-stack Investment Research Agent built to gather, analyze, and synthesize public financial data and sentiment in real time. Designed for equity analysts, fund managers, and retail investors, the system aggregates web-grounded datasets, evaluates corporate risk across multiple dimensions, generates standard SWOT and financial summaries, and produces a definitive recommendation (`INVEST` or `PASS`). By replacing hours of manual SEC filings and news checks with a centralized pipeline, FinSight AI delivers institutional-grade reports with granular confidence scoring and automated PDF compilation.

---

## Table of Contents
1. [Problem Statement](#problem-statement)
2. [Solution](#solution)
3. [Features](#features)
4. [Tech Stack](#tech-stack)
5. [System Architecture](#system-architecture)
6. [AI Workflow](#ai-workflow)
7. [Folder Structure](#folder-structure)
8. [Installation](#installation)
9. [Environment Variables](#environment-variables)
10. [API Endpoints](#api-endpoints)
11. [Database Design](#database-design)
12. [AI Report Structure](#ai-report-structure)
13. [Screenshots](#screenshots)
14. [Deployment](#deployment)
15. [Performance Optimizations](#performance-optimizations)
16. [Future Improvements](#future-improvements)
17. [Challenges Faced](#challenges-faced)
18. [Learning Outcomes](#learning-outcomes)
19. [License](#license)
20. [Author](#author)

---

## Problem Statement

Traditional equity research is a highly fragmented and manual process. Analysts must search multiple disjointed platforms to compile a company's investment profile:
- Sifting through official corporate portals and filings for company metrics.
- Querying stock market data to retrieve live valuations and ratios.
- Reviewing news outlets and social media channels to evaluate current market sentiment.
- Evaluating multi-dimensional risks (legal, financial, competitive) from dense text reports.

Because market dynamics shift rapidly, reports become stale quickly. FinSight AI addresses this bottleneck by orchestrating automated retrieval and synthesis pipelines that instantly generate real-time, structured, and referenceable investment reports from live public data.

---

## Solution

From the user's perspective, FinSight AI operates as a unified research interface:

```
[User Input: "Apple"]
       ↓
[Search Company via UI]
       ↓
[Verify Recent Local Cache] ── (Hit) ──> [Serve Instant Report from DB]
       ↓ (Miss)
[Collect Live Public Information]
       ↓
[Analyze Real-time Financial Data]
       ↓
[Evaluate Multi-dimensional Risks]
       ↓
[Compile SWOT Matrix]
       ↓
[Perform Sentiment Analysis on Latest News]
       ↓
[Execute AI Reasoner & Calculate Decision Score]
       ↓
[Generate Interactive Web Dashboard] ──> [Export Professional PDF Report]
```

---

## Features

- **Real-Time Web Grounding**: Integrates Tavily Search API for high-precision real-time information retrieval, with Gemini Google Search Grounding as a fallback.
- **Quantitative Financial Summaries**: Synthesizes revenue, market capitalization, P/E ratio, ROE, debt, and cash flows.
- **Dynamic Decisional System**: Recommends `INVEST` (Green), `HOLD` (Amber), or `PASS` (Red) dynamically based on the calculated Investment Score.
- **Granular Scoring Matrices**: Formulates an overall **Investment Score** (attractiveness) and a **Confidence Score** (data density).
- **Multi-Dimensional Risk Assessments**: Evaluates vulnerabilities across Market, Financial, Competitive, Regulatory, and Economic vectors.
- **Dynamic SWOT Compilations**: Organizes internal and external factors into clean Strengths, Weaknesses, Opportunities, and Threats lists.
- **Sentiment-Mapped News Timelines**: Displays major news items alongside sentiment classifications (`positive`, `neutral`, `negative`).
- **Explainable AI Reasoning**: Outlines the pros, cons, and primary drivers behind the agentic verdict.
- **Relational Caching Engine**: Normalizes reports in a MySQL schema with customizable cache durations (default 24h) to limit rate consumption.
- **Vibrant UI Dashboard**: Renders interactive charts, color-coded meters, SWOT grids, and timeline components.
- **Client-Side PDF Compiler**: Automatically translates the report dashboard into a formatted multi-page PDF document.

---

## Tech Stack

### Frontend
- **React.js (v19)**: Component-driven UI framework with Vite compilation.
- **Tailwind CSS (v4)**: Modern declarative styles and responsive layout engine.
- **Recharts**: Responsive SVG charts for valuation scenarios.
- **Axios**: HTTP communication client with local API URL configuration.
- **React Router Dom**: Client-side client navigation and dashboard deep-linking.

### Backend
- **Node.js & Express.js**: Asynchronous REST API server configured with ES Modules.
- **Google Generative AI SDK**: Core integration framework for executing the generative analysis.
- **LangChain.js Wrapper**: Standardizes prompts and handles structured output validation.
- **MySQL (v8)**: Relational database for transaction logging and cached analysis storage.

### Deployment & Infrastructure
- **Vercel**: Static hosting and edge serving for the React frontend.
- **Render**: Continuous deployment platform for the Express backend.
- **Railway**: Cloud-managed instance hosting the MySQL database.

---

## System Architecture

The following data-flow diagram maps the interaction between UI inputs, database transactions, and the AI agent reasoning lifecycle:

```mermaid
graph TD
    User([User]) <--> |1. Queries Company| ReactUI[React Frontend]
    ReactUI <--> |2. JSON Request/Response| ExpressAPI[Express API Server]
    ExpressAPI <--> |3. Read/Write Transactions| MySQL[(MySQL Database Cache)]
    
    subgraph AI Pipeline [LangChain Agent Engine]
        ExpressAPI <--> |4. Run Analysis| CompanyService[Company Orchestration Service]
        CompanyService --> |5. Query Real-Time Search| Tavily[Tavily Search API]
        Tavily --> |6. De-duplicated Context| CompanyService
        CompanyService <--> |7. Invoke Agent| AgentEngine[Agent Orchestrator]
        AgentEngine --> |8. Fallback Search Grounding if Tavily fails| SearchGrounding[Google Search Grounding]
        AgentEngine --> |9. Rotate Keys / Run Inference| Gemini[Gemini 3.5 Flash Model]
        Gemini --> |10. Raw Output Text| JSONParser[JSON Schema Validator]
    end
    
    JSONParser --> |11. Validated Analysis Object| ExpressAPI
```

---

## AI Workflow

When an uncached query is received by the backend, the AI pipeline executes the following sequential lifecycle:

```
[Receive Request]
       ↓
[Validate Input Constraints]
       ↓
[Assemble System Prompts & Structured Schema Rules]
       ↓
[Select Active API Key from Fallback Rotation Pool]
       ↓
[Invoke Gemini 3.5 Flash Model with Google Search Grounding Tool]
       ↓
[Google Engine Performs Real-time Search Queries & Synthesizes Results]
       ↓
[LLM Evaluates Context and Generates Structured Report Output]
       ↓
[Extract and Validate JSON Schema Integrity]
       ↓
[Normalize Data & Save to Database (Companies, Reports, Metrics, SWOT, Risks, News)]
       ↓
[Return Completed Analysis Payload to Client]
```

---

## Folder Structure

The project is split into separate root directories for decoupled development and deployment:

```
Investment-Research-Agent/
├── client/                      # React Frontend codebase
│   ├── public/                  # Static assets and icons
│   ├── src/                     # Source React modules
│   │   ├── assets/              # UI imagery
│   │   ├── components/          # Reusable presentation components
│   │   ├── pages/               # Routed views (Dashboard, History, Home)
│   │   ├── App.jsx              # Routing configurations
│   │   ├── index.css            # Base Tailwind utilities
│   │   └── main.jsx             # React DOM registration
│   ├── eslint.config.js         # Frontend linting rules
│   ├── index.html               # Main entry HTML template
│   └── vite.config.js           # Vite dev and build server config
│
├── server/                      # Node.js Express Backend codebase
│   ├── src/                     # Source Express modules
│   │   ├── agents/              # AI Agent definitions
│   │   │   ├── tools/           # Search and scraping tooling
│   │   │   └── investmentAgent.js # Main Gemini Agent loop & key rotation
│   │   ├── config/              # DB pool connection setup
│   │   ├── controllers/         # HTTP Route handlers
│   │   ├── database/            # Database initialization scripts (schema.sql)
│   │   ├── middleware/          # Validator checks and Global Error handlers
│   │   ├── prompts/             # Agent templates and JSON outputs
│   │   ├── routes/              # Express Router API definitions
│   │   ├── services/            # Cache validation and DB transaction managers
│   │   └── server.js            # Express server bootstrap
│   └── package.json             # Server dependency definitions
└── README.md                    # Project Documentation
```

### Purpose of Core Folders:
- `client/src/components`: Presentational layout fragments, including metric cards, timeline diagrams, and custom SVG gauges.
- `client/src/pages`: Key routed layout views, with the main dashboard handling Canvas and PDF compilation.
- `server/src/agents`: Isolated AI reasoning environment containing prompts and fallback key rotations.
- `server/src/services`: Decoupled orchestration layer which checks cached reports before executing LLM endpoints.

---

## Installation

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MySQL**: Server v8.0 or higher
- **Gemini API Key**: At least one active key from Google AI Studio

### Step-by-Step Setup

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Sashank206/Investment-research-agent.git
   cd Investment-Research-Agent
   ```

2. **Database Initialization**
   - Ensure your MySQL instance is running.
   - Run the schema script to initialize the database:
     ```bash
     mysql -u root -p < server/src/database/schema.sql
     ```

3. **Backend Setup**
   - Navigate to the server folder and install dependencies:
     ```bash
     cd server
     npm install
     ```
   - Create a `.env` file inside the `server/` directory:
     ```env
      PORT=5000
      MYSQLHOST=localhost
      MYSQLUSER=root
      MYSQLPASSWORD=your_mysql_password
      MYSQLDATABASE=railway
      MYSQLPORT=3306
      TAVILY_API_KEY=your_tavily_api_key
      GEMINI_API_KEY=your_primary_gemini_key
      GEMINI_API_KEY_2=your_fallback_key_2
      GEMINI_API_KEY_3=your_fallback_key_3
      CACHE_DURATION_HOURS=24
     ```
   - Start the Express server:
     ```bash
     npm run dev
     ```

4. **Frontend Setup**
   - Navigate to the client folder and install dependencies:
     ```bash
     cd ../client
     npm install
     ```
   - Create a `.env` file inside the `client/` directory:
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```
   - Start the React application:
     ```bash
     npm run dev
     ```
   - Open your browser to `http://localhost:5173` to query your target company.

---

## Environment Variables

### Backend Configuration (`server/.env`)
| Variable | Description | Default | Required |
| :--- | :--- | :--- | :--- |
| `PORT` | Local server port for Express listener | `5000` | No |
| `MYSQLHOST` | Database host URL / IP address | `localhost` | Yes |
| `MYSQLPORT` | Connection port for MySQL service | `3306` | Yes |
| `MYSQLDATABASE` | Target schema database name | `railway` | Yes |
| `MYSQLUSER` | Database connection username | `root` | Yes |
| `MYSQLPASSWORD` | Database connection password | - | Yes |
| `MYSQL_PUBLIC_URL` | Override URL (e.g. Railway connection string) | - | No |
| `TAVILY_API_KEY` | API key for Tavily Search API queries | - | Yes |
| `GEMINI_API_KEY` | Primary API key for Gemini inference | - | Yes |
| `GEMINI_API_KEY_2` | First fallback API key for fallback rotation | - | No |
| `GEMINI_API_KEY_3` | Second fallback API key for fallback rotation | - | No |
| `CACHE_DURATION_HOURS`| Lifespan of a cached database analysis report | `24` | No |

### Frontend Configuration (`client/.env`)
| Variable | Description | Default | Required |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | Base endpoint location pointing to backend Express API | `http://localhost:5000/api` | Yes |

---

## API Endpoints

### 1. Company Analysis
- **Endpoint**: `/api/company/analyze`
- **Method**: `POST`
- **Description**: Triggers a live agent analysis for the target company or returns a cached record if one exists.
- **Request Body**:
  ```json
  {
    "company": "Tesla"
  }
  ```
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": 12,
      "company": "Tesla",
      "summary": "Tesla, Inc. designs, develops, manufactures, sells, and leases fully electric vehicles, energy generation and storage systems...",
      "recommendation": "INVEST",
      "confidence": 88,
      "investmentScore": 82,
      "createdAt": "2026-07-12T07:50:00.000Z"
    }
  }
  ```

### 2. Search History
- **Endpoint**: `/api/history`
- **Method**: `GET`
- **Description**: Retrieves a history of all successfully analyzed company reports.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 12,
        "company": "Tesla",
        "industry": "Automotive / Clean Energy",
        "recommendation": "INVEST",
        "confidence": 88,
        "investmentScore": 82,
        "createdAt": "2026-07-12T07:50:00.000Z"
      }
    ]
  }
  ```

### 3. Fetch Specific Report
- **Endpoint**: `/api/report/:id`
- **Method**: `GET`
- **Description**: Returns all historical relationships and details of a report by its primary key database ID.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": 12,
      "company": "Tesla",
      "profile": { "industry": "Automotive", "ceo": "Elon Musk", "founded": "2003", "headquarters": "Austin, Texas" },
      "financials": { "revenue": "$96.7B", "marketCap": "$560B", "peRatio": "45.2", "roe": "22.4%", "profitMargin": "15.3%", "debt": "$8B", "cashFlow": "$13.2B", "revenueGrowth": "18.8%" },
      "swot": { "strengths": ["Brand dominance"], "weaknesses": ["Key-person risk"], "opportunities": ["FSD scaling"], "threats": ["EV margin compression"] },
      "risks": [ { "category": "Market Risk", "description": "Valuation premium shifts" } ],
      "news": [ { "title": "Tesla Q2 Output Hits Estimations", "sentiment": "positive" } ]
    }
  }
  ```

### 4. Delete Report
- **Endpoint**: `/api/history/:id`
- **Method**: `DELETE`
- **Description**: Deletes a specific report from history.
- **Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Report deleted successfully."
  }
  ```

---

## Database Design

The database normalized structure contains the following relational tables to cache and model investment profiles:

```
                       ┌──────────────┐
                       │  companies   │
                       └──────┬───────┘
                              │ 1
                              │
                              │ 1..*
                       ┌──────▼───────┐
                       │   reports    │
                       └─┬───┬───┬───┬┘
       ┌─────────────────┘   │   │   └────────────────┐
     1 │                     │ 1 │ 1                  │ 1
       │                     │   │                    │
     1 │                   1 │   │ 1..*             1 │
 ┌─────▼─────────────┐   ┌───▼───┴──────────┐   ┌─────▼────────┐
 │ financial_metrics │   │  swot_analysis   │   │    risks     │
 └───────────────────┘   └──────────────────┘   └──────────────┘
```

### Table Schemas:

#### 1. `companies`
Holds the profile parameters of successfully searched corporate entities.
- `id` (INT, Primary Key, Auto Increment)
- `name` (VARCHAR, Unique Indexed)
- `industry` (VARCHAR)
- `ceo` (VARCHAR)
- `founded` (VARCHAR)
- `headquarters` (VARCHAR)
- `summary` (TEXT)

#### 2. `reports`
Core verdict metadata reference sheet linked to parent company.
- `id` (INT, Primary Key)
- `company_id` (INT, Foreign Key referencing `companies.id` ON DELETE CASCADE)
- `recommendation` (VARCHAR, "INVEST" or "PASS")
- `confidence` (INT, Check 0-100)
- `investment_score` (INT, Check 0-100)
- `reason` (TEXT)
- `ai_explanation` (JSON structure storing details like step-by-step reasoning, pros, cons, and drivers)

#### 3. `financial_metrics`
Key financial values compiled at execution time.
- `id` (INT, Primary Key)
- `company_id` (INT, Foreign Key referencing `companies.id`)
- `report_id` (INT, Foreign Key referencing `reports.id` ON DELETE CASCADE)
- `revenue`, `market_cap`, `pe_ratio`, `roe`, `profit_margin`, `debt`, `cash_flow`, `revenue_growth` (VARCHAR)

#### 4. `swot_analysis`
Granular SWOT matrix rows linked to the parent report.
- `id` (INT, Primary Key)
- `report_id` (INT, Foreign Key referencing `reports.id` ON DELETE CASCADE)
- `type` (ENUM: 'strength', 'weakness', 'opportunity', 'threat')
- `point` (TEXT)

#### 5. `risks`
Vulnerabilities categorization.
- `id` (INT, Primary Key)
- `report_id` (INT, Foreign Key referencing `reports.id` ON DELETE CASCADE)
- `risk_type` (VARCHAR, e.g., "Competitive Risk", "Regulatory Risk")
- `description` (TEXT)

#### 6. `news`
Sentiment-coded timeline records fetched during grounding.
- `id` (INT, Primary Key)
- `report_id` (INT, Foreign Key referencing `reports.id` ON DELETE CASCADE)
- `title` (VARCHAR)
- `summary` (TEXT)
- `sentiment` (ENUM: 'positive', 'neutral', 'negative')

#### 7. `search_history`
Main search index logs.
- `id` (INT, Primary Key)
- `query` (VARCHAR, Indexed)
- `created_at` (TIMESTAMP)

---

## AI Report Structure

Each compiled report follows an organized framework containing:
1. **Executive Summary**: Core profile data showing corporate headcounts, industry categorizations, and foundation metadata.
2. **Financial Analysis**: Highlighted overview grid mapping profitability ratio percentages, debt weights, and cash flow strengths.
3. **SWOT Grid**: Organized panel displaying positive internal drivers vs external competitive threats.
4. **Risk Analysis Matrix**: Multi-vector list detailing specific market, legal, and operational risks.
5. **AI Deep Dive Analysis**: Broad text assessments reviewing innovation avenues, R&D updates, and management capabilities.
6. **Future Outlook**: Short, medium, and long-term timelines backed by projected 5-year growth paths and scenario models.
7. **Investment Recommendation**: Decisive action verdict supported by specific confidence scores and pros/cons lists.
8. **Sources Timeline**: Clickable grounding metadata mapping search-referencing URL paths.

---

## Screenshots

*Screenshots representing core views in production:*

#### Landing Page
![Landing Page](https://raw.githubusercontent.com/Sashank206/Investment-research-agent/main/client/src/assets/hero.png)

#### Dashboard View
*(An interactive UI displaying SWOT matrices, confidence meters, and the valuation trajectory charts)*

#### AI Analysis & Grounding Sources
*(Granular step-by-step pros/cons, key drivers, and the list of verified real-time sources)*

#### PDF Report Compiler
*(Client-side multi-page PDF document generator with uniform headers and footers)*

---

## Deployment

```
[React Client] ──── HTTP (JSON) ───> [Express API Server] ──── Query ───> [Railway MySQL]
 (Vercel Client)                     (Render Service Web)
```

- **Frontend Deployment (Vercel)**: Configured with router redirects for SPA page refreshes.
- **Backend Deployment (Render)**: Bound to the Express server environment, pointing endpoints directly to the external database credentials.
- **Database (Railway)**: A production MySQL instance configured with automatic connection pool management.

---

## Performance Optimizations

- **Automatic Caching**: Checks existing databases for company analysis prior to calling AI endpoints. Serving requests from MySQL takes less than **100ms** compared to **15-20s** for model synthesis.
- **Fallback Key Rotation**: If the primary Gemini key returns a rate-limit error, the engine immediately rotates through the next configured key without crashing the user's active session.
- **Optimized PDF Generation**: Clones the dashboard HTML node in memory and sanitizes styling layers (removing unsupported colors/mixes) before rendering to avoid generation latency.
- **Structured Error Handling**: Utilizes an Express error-boundary middleware to trap database transaction errors or invalid client payloads without crashing the Node process.

---

## Future Improvements

- **Interactive Portfolio comparison**: Enable users to view SWOT grids or metrics for two companies side-by-side.
- **Watchlist Notifications**: Periodic backend agent sweeps of configured companies that send alert emails when a verdict shifts from `PASS` to `INVEST`.
- **User Authentication**: Secure user login with JWT tokens to keep searches, watchlists, and report histories private.
- **SEC Filing Vector Parsing**: RAG (Retrieval-Augmented Generation) pipeline over quarterly 10-K and 10-Q PDF documents.

---

## Challenges Faced

1. **Gemini 2.5-Flash Deprecation**: During deployment, the older `gemini-2.5-flash` model returned `404 Not Found`. We upgraded the engine to `gemini-3.5-flash`, which resolved API connectivity.
2. **Synchronous React Effect Hooks**: Direct state updates inside `useEffect` led to cascading render warnings. We resolved this by wrapping the fetch requests in a deferred `setTimeout` wrapper and checking component mounting variables.
3. **Inner Component Lifecycle Resets**: Placing presentational sub-components inside the render path of `Dashboard.jsx` caused local state resets. Moving the definitions outside the main component resolved this anti-pattern.
4. **API Rate Limits**: The Gemini free tier is subject to strict request quotas. To mitigate this, we implemented automatic database checks and a fallback API key rotation sequence.

---

## Learning Outcomes

- **State Management & React Hook Lifecycles**: Gained deeper experience managing component mounting flags inside React's `useEffect` hooks, preventing memory leaks and avoiding synchronous state setting loops.
- **Dynamic Database Transactions**: Handled multi-table relational schema writes sequentially, ensuring related tables are successfully populated under a single commit transaction.
- **Decoupled System Design**: Built a clean, decoupled architecture separating client routing from backend business services, which simplifies testing and independent deployment.
- **Robust API Key Fallbacks**: Developed a custom key rotation mechanism to bypass free-tier rate limits, improving uptime in prototype environments.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Author

- **Name**: Sashank Boddu
- **GitHub**: [@Sashank206](https://github.com/Sashank206)
- **LinkedIn**: [@Sashankboddu](https://www.linkedin.com/in/sashankboddu)
