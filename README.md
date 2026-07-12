# <img src="assets/logo.png" width="40" alt="InvestIQ AI Logo" align="center" /> InvestIQ AI: Autonomous Investment Research Agent

<p align="center">
  <a href="https://nodejs.org/"><img src="https://img.shields.io/badge/Node.js-v18%2B-green.svg" alt="Node.js" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-v19.0-blue.svg" alt="React" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/TailwindCSS-v4.0-38bdf8.svg" alt="TailwindCSS" /></a>
  <a href="https://www.mysql.com/"><img src="https://img.shields.io/badge/MySQL-v8.0-orange.svg" alt="MySQL" /></a>
  <a href="https://ai.google.dev/"><img src="https://img.shields.io/badge/LLM-Gemini--3.5--Flash-red.svg" alt="LLM Gemini" /></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License" /></a>
</p>

InvestIQ AI is a production-grade, autonomous investment research agent built to gather, analyze, and synthesize public financial data and news sentiment in real time. Designed for equity analysts, fund managers, and retail investors, the system aggregates web-grounded datasets, evaluates corporate risks, constructs SWOT summaries, and computes a definitive decision score and verdict (`INVEST`, `HOLD`, or `PASS`). By replacing hours of manual SEC filings and news sweeps with a centralized pipeline, InvestIQ AI delivers institutional-grade reports with granular confidence scoring and automated PDF compilation.

---

## 📌 Table of Contents

- [Problem Statement](#-problem-statement)
- [Solution](#-solution)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Folder Structure](#-folder-structure)
- [Installation & Setup](#-installation--setup)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Database Design](#-database-design)
- [AI Workflow & LLM Pipeline](#-ai-workflow--llm-pipeline)
- [Caching Strategy](#-caching-strategy)
- [PDF Generation](#-pdf-generation)
- [Deployment](#-deployment)
- [Visual Screenshots](#-visual-screenshots)
- [Example Reports](#-example-reports)
- [Future Improvements](#-future-improvements)
- [Challenges Faced](#-challenges-faced)
- [Learning Outcomes](#-learning-outcomes)
- [License](#-license)
- [Author](#-author)

---

## ❓ Problem Statement

Traditional equity research is a highly fragmented and manual process. Analysts must search multiple disjointed platforms to compile a company's investment profile:
- Sifting through official corporate portals and filings for company metrics.
- Querying stock market data to retrieve live valuations and ratios.
- Reviewing news outlets and social media channels to evaluate current market sentiment.
- Evaluating multi-dimensional risks (legal, financial, competitive) from dense text reports.

Because market dynamics shift rapidly, reports become stale quickly. InvestIQ AI addresses this bottleneck by orchestrating automated retrieval and synthesis pipelines that instantly generate real-time, structured, and referenceable investment reports from live public data.

---

## 💡 Solution

From the user's perspective, InvestIQ AI operates as a unified, real-time research interface:

```mermaid
flowchart TD
    Start([Search Company via UI]) --> CacheCheck{Verify Recent Cache}
    CacheCheck -- Hit --> ServeCache[Serve Instant Report from DB]
    CacheCheck -- Miss --> Search[Collect Live Public Info via Tavily/Google]
    Search --> LLM[Analyze Financials & News via Gemini 3.5 Flash]
    LLM --> Validation{Validate JSON Schema}
    Validation -- Valid --> Save[Store Report in MySQL Database]
    Validation -- Invalid --> HandleError[Error Handling / Fallback Parse]
    Save --> Render[Display Dashboard & Export PDF]
    HandleError --> Render
```

1. **User Search**: The user enters a company name in the React web dashboard.
2. **Relational Cache Check**: The backend verifies if a recent report (e.g., within 24 hours) is already stored in the MySQL database. If a cache hit occurs, it serves the report instantly (~100ms).
3. **Web-Grounded Retrieval**: On a cache miss, the Express server queries the Tavily Search API for real-time market data, company metrics, and the latest news articles.
4. **LLM Synthesis & Reasoning**: De-duplicated context is built and passed to the Gemini 3.5 Flash model to execute agentic reasoning, SWOT analysis, sentiment profiling, and score calculation.
5. **Schema Validation**: The output is validated against strict JSON schemas.
6. **Data Normalization & Storage**: The structured analysis is cached in the MySQL database.
7. **Client Presentation**: The frontend renders an interactive dashboard showing ratings, meters, and sentiment charts, and lets users export a professional PDF report.

---

## ⚡ Features

- **Real-Time Web Grounding**: Integrates Tavily Search API for high-precision real-time information retrieval, with Gemini Google Search Grounding as a fallback.
- **Quantitative Financial Summaries**: Synthesizes revenue, market capitalization, P/E ratio, ROE, debt, and cash flows.
- **Dynamic Decisional System**: Recommends `INVEST` (Green), `HOLD` (Amber), or `PASS` (Red) dynamically based on the calculated Investment Score.
- **Granular Scoring Matrices**: Formulates an overall **Investment Score** (attractiveness) and a **Confidence Score** (data density).
- **Multi-Dimensional Risk Assessments**: Evaluates vulnerabilities across Market, Financial, Competitive, Regulatory, and Economic vectors.
- **Dynamic SWOT Compilations**: Organizes internal and external factors into clean Strengths, Weaknesses, Opportunities, and Threats lists.
- **Sentiment-Mapped News Timelines**: Displays major news items alongside sentiment classifications (`positive`, `neutral`, `negative`).
- **Explainable AI Reasoning**: Outlines the pros, cons, and primary drivers behind the agentic verdict.
- **Relational Caching Engine**: Normalizes reports in a MySQL database with customizable cache durations (default 24h) to limit rate consumption.
- **Vibrant UI Dashboard**: Renders interactive charts, color-coded meters, SWOT grids, and timeline components.
- **Client-Side PDF Compiler**: Automatically translates the report dashboard into a formatted multi-page PDF document.

---

## 🛠️ Tech Stack

### Frontend
* **React.js (v19)**: Component-driven UI framework compiled with Vite.
* **Tailwind CSS (v4)**: Modern utility-first styling engine.
* **Recharts**: Responsive SVG charts for mapping valuation scenarios.
* **Axios**: HTTP communication client.
* **React Router Dom**: Client-side client navigation.

### Backend
* **Node.js & Express.js**: Asynchronous REST API server configured with ES Modules.
* **Google Generative AI SDK**: Core integration framework for executing Gemini model inference.
* **LangChain.js Wrapper**: Standardizes prompts and handles structured output validation.
* **MySQL (v8)**: Relational database for transaction logging and cached analysis storage.

### Deployment & Infrastructure
* **Vercel**: Static hosting and edge serving for the React frontend.
* **Render**: Continuous deployment platform for the Express backend.
* **Railway**: Cloud-managed instance hosting the MySQL database.

---

## 🏗️ System Architecture

The following diagram maps the data flows between UI inputs, database transactions, and the AI agent reasoning lifecycle:

<p align="center">
  <img src="assets/architecture.png" alt="System Architecture Diagram" width="85%" />
</p>

---

## 📁 Folder Structure

The repository is structured with a clean separation between the frontend client and the backend server:

```text
Investment-Research-Agent/
├── client/                      # React Frontend (Vite)
│   ├── public/                  # Static assets and icons
│   └── src/
│       ├── assets/              # UI images
│       ├── components/          # Reusable UI components
│       ├── pages/               # Views (Home, Dashboard, History)
│       ├── App.jsx              # Client routing
│       └── main.jsx             # React entry point
│
├── server/                      # Express Backend (Node.js)
│   └── src/
│       ├── agents/              # AI Agents (Gemini reasoning & Tavily)
│       ├── config/              # Database pool configuration
│       ├── controllers/         # API route handlers
│       ├── database/            # Schema scripts (schema.sql)
│       ├── middleware/          # Request validation & error handling
│       ├── routes/              # Express API routers
│       └── server.js            # Backend bootstrap
│
└── README.md                    # Project Documentation
```

### Key Project Modules
* [client/src/components](file:///d:/project/Investment-Research-Agent/client/src/components): UI components, including SWOT grids, news lists, metrics cards, and SVG gauges.
* [client/src/pages](file:///d:/project/Investment-Research-Agent/client/src/pages): Application views (Dashboard, History, Home) with client-side PDF generation.
* [server/src/agents](file:///d:/project/Investment-Research-Agent/server/src/agents): isolated AI reasoning environment containing prompts, Tavily wrappers, and fallback API key rotation.
* [server/src/services](file:///d:/project/Investment-Research-Agent/server/src/services): Decoupled orchestration layer managing cached database lookups and writes.

---

## 🚀 Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **MySQL**: Server v8.0 or higher
- **Gemini API Key**: At least one active key from Google AI Studio
- **Tavily API Key**: Real-time search engine credentials

### Step-by-Step Installation

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Sashank206/Investment-research-agent.git
   cd Investment-Research-Agent
   ```

2. **Initialize the Database Schema**
   - Ensure your local MySQL server is running.
   - Execute the SQL schema script to construct tables:
     ```bash
     mysql -u root -p < server/src/database/schema.sql
     ```

3. **Configure & Launch the Backend Server**
   - Navigate to the server folder and install packages:
     ```bash
     cd server
     npm install
     ```
   - Set up the environment variables file `.env` (use `.env.example` as a template):
     ```env
     PORT=5000
     MYSQL_HOST=localhost
     MYSQL_PORT=3306
     MYSQL_DATABASE=railway
     MYSQL_USER=root
     MYSQL_PASSWORD=your_mysql_password
     GEMINI_API_KEY=your_gemini_api_key_here
     TAVILY_API_KEY=your_tavily_api_key_here
     CACHE_DURATION_HOURS=24
     ```
   - Boot the server in development mode:
     ```bash
     npm run dev
     ```

4. **Configure & Launch the React Client**
   - Navigate to the client folder and install packages:
     ```bash
     cd ../client
     npm install
     ```
   - Set up the client environment file `.env`:
     ```env
     VITE_API_URL=http://localhost:5000/api
     ```
   - Boot the React application:
     ```bash
     npm run dev
     ```
   - Open your browser to `http://localhost:5173` to explore the application!

---

## 🔐 Environment Variables

### Backend Environment Configuration (`server/.env`)

| Variable | Description | Default | Required |
| :--- | :--- | :--- | :--- |
| `PORT` | Local server port for Express listener | `5000` | No |
| `MYSQL_HOST` | Database host IP address or URL | `localhost` | Yes |
| `MYSQL_PORT` | Connection port for MySQL service | `3306` | Yes |
| `MYSQL_DATABASE` | Target database schema name | `railway` | Yes |
| `MYSQL_USER` | Database connection username | `root` | Yes |
| `MYSQL_PASSWORD` | Database connection password | - | Yes |
| `TAVILY_API_KEY` | Key for Tavily Search API queries | - | Yes |
| `GEMINI_API_KEY` | Primary API key for Gemini inference | - | Yes |
| `GEMINI_API_KEY_2` | First fallback API key for rotation | - | No |
| `GEMINI_API_KEY_3` | Second fallback API key for rotation | - | No |
| `GROQ_API_KEY` | Optional fallback LLM generation key | - | No |
| `CACHE_DURATION_HOURS`| Expiry timeline of cached DB reports | `24` | No |
| `FRONTEND_URL` | Cross-Origin Resource Sharing (CORS) target | `http://localhost:5173`| No |

---

## 🔌 API Endpoints

### 1. Execute/Fetch Company Analysis
* **Endpoint**: `/api/company/analyze`
* **Method**: `POST`
* **Description**: Performs a real-time web-grounded analysis of the company, or serves a cached report if available.
* **Request Body**:
  ```json
  {
    "company": "Nvidia"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": {
      "id": 14,
      "company": "Nvidia",
      "summary": "NVIDIA Corporation designs graphics processing units (GPUs) for the gaming and professional markets, as well as system on a chip units...",
      "recommendation": "INVEST",
      "confidence": 92,
      "investmentScore": 88,
      "createdAt": "2026-07-12T08:12:00.000Z"
    }
  }
  ```

### 2. Retrieve Search History
* **Endpoint**: `/api/history`
* **Method**: `GET`
* **Description**: Returns metadata for all cached reports.
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "data": [
      {
        "id": 14,
        "company": "Nvidia",
        "industry": "Semiconductors / AI hardware",
        "recommendation": "INVEST",
        "confidence": 92,
        "investmentScore": 88,
        "createdAt": "2026-07-12T08:12:00.000Z"
      }
    ]
  }
  ```

### 3. Fetch Full Report Details
* **Endpoint**: `/api/report/:id`
* **Method**: `GET`
* **Description**: Retrieves all normalized tables (financial metrics, SWOT, risks, news) associated with a report ID.

### 4. Delete Report from Cache
* **Endpoint**: `/api/history/:id`
* **Method**: `DELETE`
* **Description**: Deletes a specific report and its children tables.

---

## 🗄️ Database Design

The database stores reports in a normalized schema to minimize duplication and support quick UI rendering.

<p align="center">
  <img src="assets/database-schema.png" alt="Database Schema Diagram" width="80%" />
</p>

### Table Descriptions:
- **`companies`**: Holds general metadata about companies (industry, founding year, headquarters, CEO).
- **`reports`**: Holds high-level agent consensus details (recommendation, confidence, score, reasoning overview).
- **`financial_metrics`**: Caches numerical metrics (P/E ratio, ROE, revenue, debt).
- **`swot_analysis`**: Relates SWOT categories ('strength', 'weakness', etc.) back to reports.
- **`risks`**: Stores categorized risk statements (e.g. Competitive Risk, Regulatory Risk).
- **`news`**: Chronologically tracks recent headlines and sentiments fetched during the research run.
- **`search_history`**: Indexes previous unique search terms.

---

## 🤖 AI Workflow & LLM Pipeline

The AI reasoning pipeline operates as a structured retrieval-augmented generation sequence:

```mermaid
flowchart LR
    Query[User Query] --> Cache{Cache Check}
    Cache -- Hit --> Display[Frontend Dashboard]
    Cache -- Miss --> Tavily[Tavily Search Retrieval]
    Tavily --> Context[Context Builder]
    Context --> Gemini[Gemini 3.5 Flash Inference]
    Gemini --> Report[Investment Report JSON]
    Report --> Validation[JSON Schema Validator]
    Validation --> DB[(MySQL Cache Database)]
    DB --> Display
```

1. **Information Retrieval**: The Tavily API queries live search indices for SEC highlights, recent financial press releases, stock trends, and regulatory alerts.
2. **Context Compilation**: The retrieved data is sanitized, de-duplicated, and constructed into structured context strings.
3. **Structured System Prompting**: The system prompt instructs Gemini 3.5 Flash to act as a conservative, detail-oriented equity researcher. It provides a strict JSON output schema.
4. **Structured JSON Validation**: Node-level validation processes verify that all keys (`financials`, `swot`, `risks`, `news`) match structural schemas. If validation fails, fallback parsing parses or isolates error components.

---

## 💾 Caching Strategy

To avoid redundant LLM calls and API fee overhead:
- **Database Checking**: Prior to running search and inference steps, the system runs a lookup against MySQL.
- **Timeline Filtering**: Caches expire after `CACHE_DURATION_HOURS` (defaults to 24h). If a query is older than this duration, it triggers a background refresh.
- **Performance Impact**: Caching drops request serving times from **15-20 seconds** (live grounding + inference) to under **100 milliseconds** (cache hit).

---

## 📄 PDF Generation

InvestIQ AI compiles multi-page PDF documents client-side using `jsPDF` and custom HTML rendering blocks.
- **Memory Rendering**: The PDF generation cloning routine creates a clean print-ready HTML block in memory, invisible to the active workspace.
- **Formatting Layouts**: Pages are split dynamically into a structured 6-page template, with custom headers, footers, page numbering, and visual canvas drawings.

---

## 🌐 Deployment

The application is deployed across three cloud platforms:

```mermaid
flowchart TD
    subgraph Client Side
        React[React Frontend] --> Vercel[Hosted on Vercel]
    end
    subgraph Backend Services
        Express[Express REST API] --> Render[Hosted on Render]
    end
    subgraph Data Layer
        MySQL[(MySQL Database)] --> Railway[Hosted on Railway]
    end
    subgraph External API Layer
        Gemini[Gemini API]
        Tavily[Tavily Search API]
    end
    
    React -- HTTP / JSON Requests --> Express
    Express -- SQL Queries --> MySQL
    Express -- Inference --> Gemini
    Express -- Real-Time Web Search --> Tavily
```

* **Frontend Client (Vercel)**: Deployed as a single page application (SPA) with routing fallbacks.
* **Backend API (Render)**: Deployed as a web service running Node.js.
* **Database (Railway)**: A production MySQL server connection with managed pooling.

---

## 📸 Visual Screenshots

### 1. Home / Search Page
*Search for any company to analyze it instantly in our sleek landing UI:*
<p align="center">
  <img src="screenshots/home-page.png" alt="Home Page Screenshot" width="90%" />
</p>

### 2. Main Analytics Dashboard
*View quantitative scores, dynamic gauge indicators, and core metrics:*
<p align="center">
  <img src="screenshots/dashboard.png" alt="Dashboard Screenshot" width="90%" />
</p>

### 3. AI Investment Report
*Read detailed Investment Thesis reports and key pros, cons, and drivers:*
<p align="center">
  <img src="screenshots/investment-report.png" alt="Investment Report Screenshot" width="90%" />
</p>

### 4. Future Outlook Timeline
*Inspect 3-stage business projections (short, medium, and long term):*
<p align="center">
  <img src="screenshots/future-outlook.png" alt="Future Outlook Screenshot" width="90%" />
</p>

### 5. Research History
*Access previously researched company reports and cache records instantly:*
<p align="center">
  <img src="screenshots/search-history.png" alt="Search History Screenshot" width="90%" />
</p>

### 6. Exported PDF Reports
*Export clean, multi-page PDFs matching standard analytical reports:*
<p align="center">
  <img src="screenshots/pdf-report.png" alt="PDF Report Screenshot" width="90%" />
</p>

---

## 📁 Example Reports

We have compiled reference PDF reports generated directly from InvestIQ AI:
- 📄 [Microsoft Investment Report](example-reports/microsoft-report.pdf)
- 📄 [Nvidia Investment Report](example-reports/nvidia-report.pdf)
- 📄 [TCS Investment Report](example-reports/tcs-report.pdf)
- 📄 [Apple Investment Report](example-reports/apple-report.pdf)

---

## 🔮 Future Improvements

- **Interactive Comparison**: Enable users to view SWOT grids or metrics for two companies side-by-side.
- **Watchlist Notifications**: Periodic backend agent sweeps that send email alerts when an investment verdict changes.
- **Secure Authentication**: Secure user login with JWT tokens to keep watchlists and report histories private.
- **RAG Filing Vector Indexing**: RAG (Retrieval-Augmented Generation) pipeline over quarterly 10-K and 10-Q PDF documents.

---

## 🚧 Challenges Faced

1. **Gemini SDK versioning**: Older `gemini-2.5-flash` model endpoint calls returned `404 Not Found`. Upgrading to `gemini-3.5-flash` stabilized inference.
2. **React Hooks State Updates**: Direct state updates inside `useEffect` led to cascading render warnings. Resolved by deferring state changes inside component mounting loops.
3. **API Rate Limits**: The Gemini free tier is subject to strict request quotas. To mitigate this, we implemented automatic database caching checks and a fallback API key rotation sequence.

---

## 🎓 Learning Outcomes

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
- **LinkedIn**: [Sashank Boddu](https://www.linkedin.com/in/sashankboddu)
- **Email**: durgaramsashank2006@gmail.com
