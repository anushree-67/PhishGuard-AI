# PhishGuard-AI
**Context-Aware Phishing Detection System (Email / SMS / URL)**

PhishGuard-AI detects phishing attempts using a combination of natural language processing (NLP), cybersecurity rules, risk scoring, and explainable output.  
Unlike traditional systems that rely only on keywords or URL blacklists, this system analyzes message intent, sender patterns, URL behavior, and social-engineering indicators.

---

## Features

- Analyze Email or SMS content and generate a phishing risk score
- Detect malicious URLs, including shortened links, lookalike domains, abnormal redirects, and IP-based links
- NLP-based intent detection (urgency, fear, reward, account threat, credential requests)
- Hybrid detection using rule-based analysis and machine learning scoring
- Explainable results with clear reasoning
- Optional dashboard for reports and history

---

## System Workflow (Pipeline)

User Input (Email/SMS/URL)  
→ Preprocessing (text cleaning, link extraction, normalization)  
→ NLP Feature Extraction (keywords, intent signals, entities)  
→ Cyber Rule Engine (domain checks, header analysis, suspicious patterns)  
→ Risk Scoring Model (weighted scoring or machine learning model)  
→ Explanation Generator (risk reasons and safety recommendations)  
→ Web Dashboard Output

---

## Technology Stack

- Frontend: Next.js (Firebase Studio)
- Backend/API: FastAPI (Python)
- Database: Firebase Firestore or SQLite/PostgreSQL
- Authentication: Firebase Authentication (optional)
- Deployment: Firebase Hosting or Vercel (frontend), Render or Railway (backend)

