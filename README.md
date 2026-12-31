# BriefReady

**Every Great Project Starts With Clarity.**

BriefReady is an AI-powered platform built for **CodePulse48 – National Hackathon** (conducted by WeCodeCoders) by **Team O(1)**. It transforms vague, unstructured client requests into clear, risk-checked, and development-ready project briefs before coding begins.

---

## Team O(1) — Roles & Contributions

| Member | Areas Managed |
| :--- | :--- |
| **Piyush Chothani** | **Frontend & AI Engine** — React.js user interface, dashboards, forms, checklist, requirement extraction, question generation, validation, and contradiction detection |
| **Nitish Mittal** | **Backend & PostgreSQL Database** — Node.js + Express.js API routes, business logic, AI communication, PostgreSQL schema, project briefs, requirements, and client answers persistence |

---

## Problem Statement

Freelancers, small development teams, digital agencies, and project managers frequently receive client requests over chat or email that leave out critical decisions—such as *"Build a modern e-commerce website quickly with all important features."*

Without clarity before starting work:
- **Unclear deliverables** lead to scope creep during development.
- **Vague expectations** (*"modern"*, *"quickly"*, *"ASAP"*) cause rejected designs and rework.
- **Missing information** (deadlines, content ownership, payment methods) stalls progress.
- **Misaligned expectations** create disputes at handover.

## Proposed Solution

BriefReady bridges the gap between receiving a vague client message and starting development:
1. **Understand** — Preserves the client's original wording while masking sensitive emails and phone numbers before AI processing.
2. **Identify** — Categorises requirements into **Mentioned** (verified against exact verbatim quotes), **Unclear**, and **Missing**, while flagging project risks.
3. **Clarify & Validate** — Generates prioritised questions you can copy and send via WhatsApp or email, then analyses pasted client replies across multiple rounds to catch vague answers and contradictions.
4. **Generate** — Tracks deliverables in an editable checklist, calculates a transparent readiness score, and builds an editable 12-section project brief.

---

## Core Features (8 Implemented)

1. **Risk Detection** — Identifies ambiguity, timeline uncertainty, dependency gaps, and scope risks with severity (`High`, `Medium`, `Low`), potential impact, and suggested actions.
2. **Priority Questions** — Generates concise, client-ready clarification questions sorted by priority (`high`, `medium`, `low`) with individual Copy and **Copy All Questions** actions.
3. **Requirement Categorisation** — Classifies items into **Mentioned**, **Unclear**, and **Missing**. Every *Mentioned* item is strictly verified against a verbatim quote in the original request; unverified quotes are flagged for manual review.
4. **Clarification Loop (Copy-Paste Q&A)** — Accepts pasted client replies from any external channel, stores only masked answers in PostgreSQL, evaluates answer sufficiency, preserves multi-round history, and generates follow-up questions for vague answers (e.g., *"soon"*).
5. **Contradiction Detector** — Compares new client answers against the original request and earlier rounds, displays conflicting statements side by side, and requires explicit human review before resolution.
6. **Editable Checklist** — Manages tracked requirements and deliverables with `pending`, `confirmed`, and `unresolved` states, inline editing, adding/deleting items, and recalculation of readiness.
7. **Brief Readiness Meter** — Transparently calculates `(Confirmed requirements / Total tracked requirements) × 100`, capped at **60%** whenever a high-severity risk or unresolved contradiction remains open.
8. **Final Brief Generation** — Generates an editable 12-section project brief (*Project Overview, Objectives, Functional Requirements, Deliverables, Technical Requirements, Timeline, Dependencies and Responsibilities, Confirmed Requirements, Unresolved Requirements, Open Questions, Risks and Contradictions, Acceptance Criteria*) marking unknowns as `"To be confirmed"`, with **Copy Markdown** and **Download `.md`** export.

---

## Technology Stack

- **Frontend:** React 19, Vite 6, React Router 7, Tailwind CSS v4, Lucide React
- **Backend:** Node.js, Express.js 5 (ES modules), CORS, dotenv
- **AI Engine:** Google Gemini API (`@google/genai`, configured model: `gemini-3.5-flash-lite`)
- **Database:** PostgreSQL (`pg`) hosted on Neon
- **Deployment Targets:** Vercel (Frontend), Render (Backend), Neon (Database)

---

## System Architecture

```text
User Input (React + Vite Frontend)
        │
        ▼  REST / JSON (/api/briefs/*)
Express.js Backend (Validation, PII Masking, Readiness Engine)
        │                                │
        ▼  Masked Text                   ▼  Parameterised SQL
Google Gemini API                Neon PostgreSQL
(Structured JSON Output)         (briefs & clarification_rounds)
```

- **Privacy & Security:** `GEMINI_API_KEY` and `DATABASE_URL` stay strictly on the backend. Email addresses and phone numbers are masked before sending text to Gemini, and only `masked_answers` are persisted in `clarification_rounds`.
- **Quote Verification Guard:** The backend verifies every AI-returned *Mentioned* quote against `original_request` before saving.

---

## Project Folder Structure

```text
BriefReady-main/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   │   ├── index.js                     # Express app, CORS, /api/health, error handler
│   │   ├── controllers/
│   │   │   └── briefsController.js      # Controllers for all 8 endpoints
│   │   ├── db/
│   │   │   ├── initDb.js                # Runs schema.sql safely on startup
│   │   │   ├── pool.js                  # PostgreSQL Pool (SSL enabled for remote/Neon)
│   │   │   └── schema.sql               # briefs + clarification_rounds tables
│   │   ├── routes/
│   │   │   └── briefs.js                # /api/briefs routes
│   │   ├── services/
│   │   │   ├── geminiService.js         # Gemini SDK wrapper, JSON parser, 503 retry
│   │   │   ├── masking.js               # Email & phone masking
│   │   │   ├── prompts.js               # Analysis, clarification & brief prompts
│   │   │   ├── readiness.js             # Readiness score & 60% critical cap
│   │   │   └── validators.js            # Input, quote & AI output validation
│   │   └── utils/
│   │       └── errors.js                # AppError & secret-redacting sanitizer
│   └── tests/
│       ├── api.test.js                  # Live end-to-end integration test
│       ├── masking.test.js
│       ├── readiness.test.js
│       └── validators.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vercel.json                      # SPA rewrite rules for React Router
    ├── vite.config.js                   # Vite + Tailwind v4 + /api dev proxy
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── api/
        │   └── client.js                # Central API fetch client
        ├── components/
        │   ├── BrandLogo.jsx
        │   ├── ChecklistEditor.jsx
        │   ├── ContradictionCard.jsx
        │   ├── Layout.jsx
        │   ├── LoadingSkeleton.jsx
        │   ├── QuestionList.jsx
        │   ├── ReadinessMeter.jsx
        │   ├── RiskCard.jsx
        │   └── StatusBadge.jsx
        └── pages/
            ├── AnalysisPage.jsx
            ├── DashboardPage.jsx
            ├── FinalBriefPage.jsx
            ├── LandingPage.jsx
            └── NewProjectPage.jsx
```

---

## Installation & Setup

### Prerequisites
- Node.js (v20+ recommended)
- A PostgreSQL database (local or [Neon](https://neon.tech/))
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/)

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your credentials (never commit `.env` files):

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend (optional for local dev because vite.config.js proxies /api to localhost:5000)
cp frontend/.env.example frontend/.env
```

#### Backend Environment Variables (`backend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `PORT` | Port for Express server | `5000` |
| `DATABASE_URL` | PostgreSQL / Neon connection string | `postgresql://user:pass@host/db?sslmode=require` |
| `GEMINI_API_KEY` | Google Gemini API key (backend-only) | `your_gemini_api_key_here` |
| `GEMINI_MODEL` | Gemini model ID | `gemini-3.5-flash-lite` |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins | `http://localhost:5173` |

#### Frontend Environment Variables (`frontend/.env`)

| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend base URL (leave empty in local dev to use Vite proxy, set to Render URL in production) | `http://localhost:5000` |

### 3. Database Setup (Neon PostgreSQL)

1. Create a project in [Neon](https://neon.tech/) and copy the connection string into `backend/.env` as `DATABASE_URL`.
2. Start the backend server once — [initDb.js](file:///backend/src/db/initDb.js) automatically executes [schema.sql](file:///backend/src/db/schema.sql) using additive, idempotent `CREATE TABLE IF NOT EXISTS` and `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` statements.
3. Remote database connections automatically enable SSL in [pool.js](file:///backend/src/db/pool.js).

---

## Running the Application Locally

Start the backend and frontend in two separate terminals:

```bash
# Terminal 1 — Backend API (http://localhost:5000)
cd backend
npm run dev
```

```bash
# Terminal 2 — Frontend Dev Server (http://localhost:5173)
cd frontend
npm run dev
```

For production builds:

```bash
# Frontend production bundle (outputs to frontend/dist/)
cd frontend
npm run build

# Backend production start
cd backend
npm start
```

---

## API Endpoint Documentation

Base URL (local): `http://localhost:5000`

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns API status, PostgreSQL connection state, and Gemini configuration flag |
| `POST` | `/api/briefs/analyse` | Analyses `projectName` and `clientRequest` with Gemini, validates quotes, computes readiness, and saves the brief |
| `GET` | `/api/briefs` | Lists all saved briefs with summary counts and readiness scores |
| `GET` | `/api/briefs/:id` | Fetches a single brief along with all saved `clarificationRounds` |
| `PUT` | `/api/briefs/:id` | Updates checklist items, risks, contradictions, or `draftText` and recalculates readiness |
| `POST` | `/api/briefs/:id/clarifications` | Masks pasted `clientAnswers`, evaluates sufficiency, detects contradictions, generates follow-up questions, and saves a new round |
| `POST` | `/api/briefs/:id/rescan` | Re-evaluates all saved clarification rounds against the original request and returns a preview |
| `POST` | `/api/briefs/:id/generate` | Generates the structured 12-section `finalBrief` and Markdown `draftText` |
| `DELETE` | `/api/briefs/:id` | Deletes a brief and cascades to its `clarification_rounds` |

---

## Testing

All backend tests use Node's built-in test runner (`node --test`).

```bash
# Run unit tests (masking, quote validation, readiness calculation & 60% cap)
cd backend
npm test

# Run live end-to-end integration test (requires backend running + valid .env)
# Note: creates a [TEST-SUITE] record and cleans it up in a finally block
npm run test:integration
```

Frontend build verification:

```bash
cd frontend
npm run build
```

---

## Deployment Guide

### 1. Database (Neon PostgreSQL)
- Ensure your Neon project is active and copy the pooled or direct connection string (`?sslmode=require`).

### 2. Backend (Render)
- Create a **Web Service** on [Render](https://render.com/) connected to your GitHub repository.
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `DATABASE_URL` = your Neon connection string
  - `GEMINI_API_KEY` = your Gemini API key
  - `GEMINI_MODEL` = `gemini-3.5-flash-lite`
  - `CORS_ORIGIN` = your Vercel frontend URL (e.g., `https://briefready.vercel.app`)
- Verify `https://<your-render-service>.onrender.com/api/health` returns `"database": "connected"`.

### 3. Frontend (Vercel)
- Import your GitHub repository on [Vercel](https://vercel.com/).
- **Root Directory:** `frontend`
- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL` = `https://<your-render-service>.onrender.com`
- `frontend/vercel.json` is included so React Router paths refresh cleanly without 404 errors.

---

## Screenshots

> Add screenshots of the live application here before final hackathon submission.

- **Landing Page:** `<!-- ![Landing Page](docs/screenshots/landing.png) -->`
- **Dashboard Overview:** `<!-- ![Dashboard](docs/screenshots/dashboard.png) -->`
- **Analysis Workspace (Requirements, Risks & Questions):** `<!-- ![Analysis Workspace](docs/screenshots/analysis.png) -->`
- **Clarification Loop & Contradiction Detector:** `<!-- ![Clarification & Contradictions](docs/screenshots/clarification.png) -->`
- **Readiness Meter & Final Brief Generator:** `<!-- ![Final Brief](docs/screenshots/final-brief.png) -->`
