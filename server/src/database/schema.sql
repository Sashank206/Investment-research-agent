-- Database Schema for AI Investment Research Agent
CREATE DATABASE IF NOT EXISTS railway;
USE railway;

-- 1. Companies Table
CREATE TABLE IF NOT EXISTS companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL UNIQUE,
  industry VARCHAR(100),
  ceo VARCHAR(100),
  founded VARCHAR(50),
  headquarters VARCHAR(255),
  summary TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_company_name (name)
) ENGINE=InnoDB;

-- 2. Reports Table
CREATE TABLE IF NOT EXISTS reports (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  recommendation VARCHAR(20) NOT NULL, -- "INVEST" or "PASS"
  confidence INT NOT NULL CHECK (confidence BETWEEN 0 AND 100),
  investment_score INT NOT NULL CHECK (investment_score BETWEEN 0 AND 100),
  reason TEXT NOT NULL,
  ai_explanation JSON, -- Stores step-by-step breakdown, pros, cons, and key drivers
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_report_created (created_at)
) ENGINE=InnoDB;

-- 3. Financial Metrics Table
CREATE TABLE IF NOT EXISTS financial_metrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  report_id INT NOT NULL,
  revenue VARCHAR(50),
  market_cap VARCHAR(50),
  pe_ratio VARCHAR(50),
  roe VARCHAR(50),
  profit_margin VARCHAR(50),
  debt VARCHAR(50),
  cash_flow VARCHAR(50),
  revenue_growth VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. SWOT Analysis Table
CREATE TABLE IF NOT EXISTS swot_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  type ENUM('strength', 'weakness', 'opportunity', 'threat') NOT NULL,
  point TEXT NOT NULL,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Risks Table
CREATE TABLE IF NOT EXISTS risks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  risk_type VARCHAR(100) NOT NULL, -- e.g. "Market Risk", "Financial Risk", "Competition"
  description TEXT NOT NULL,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. News Articles Table
CREATE TABLE IF NOT EXISTS news (
  id INT AUTO_INCREMENT PRIMARY KEY,
  report_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  summary TEXT,
  sentiment ENUM('positive', 'neutral', 'negative') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 7. Search History Table
CREATE TABLE IF NOT EXISTS search_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  query VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_search_query (query)
) ENGINE=InnoDB;
