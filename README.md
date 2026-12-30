# OpenLearning AI

> **Learn anything. Follow a structured path. Without expensive courses.**

OpenLearning AI is an intelligent learning platform that transforms any topic or paid course into a structured, interactive curriculum powered by high-quality free resources and AI.

![Status](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

## Overview

The internet is full of learning resources, but finding the right content and turning it into a structured learning journey is still a challenge.

OpenLearning AI bridges this gap through an **Intelligent Aggregation Layer**. Give it a topic or a link to a paid bootcamp, and it generates a structured syllabus, maps relevant free YouTube videos to each module, and creates an interactive learning environment around them.

From understanding concepts with a context-aware AI tutor to testing knowledge through quizzes and planning study sessions, OpenLearning AI brings the entire learning journey together in one place.

## Key Features

- **AI-Powered Curriculum Generation**  
  Turn any topic into a structured, personalized learning roadmap with clear modules and learning objectives.

- **Paid Course to Free Learning**  
  Extract the syllabus from a paid course and recreate its learning structure using relevant free video resources.

- **Context-Aware AI Tutor**  
  Ask questions while watching a video. The tutor uses its transcript as context to provide relevant, grounded explanations.

- **Real-Time Voice Mentorship**  
  Interact with the AI tutor through natural, hands-free voice conversations powered by Gemini Live.

- **Automated Knowledge Assessment**  
  Generate quizzes for each learning module to evaluate understanding before moving forward.

- **Personalized Study Scheduling**  
  Convert your learning roadmap into a weekly study schedule based on your availability.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, TypeScript, TailwindCSS, Framer Motion, Spline |
| Node.js Backend | Node.js, Express, WebSockets, Supabase |
| AI Engine | Python, FastAPI, Crawl4AI, Gemini 2.5 Flash, Pydantic |
| Database & Authentication | Supabase, PostgreSQL, Supabase Auth |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js v18 or later
- Python 3.10 or later
- A Supabase account
- A Google Gemini API key

### 1. Frontend Setup

Navigate to the frontend directory and install dependencies:

```bash
cd frontend
npm install
npm run dev
```

### 2. Node.js Backend Setup

Open a new terminal and navigate to the backend directory:

```bash
cd backend
npm install
node server.js
```

### 3. Python AI Engine Setup

Open another terminal and navigate to the Python engine directory:

```bash
cd engine
pip install -r requirements.txt
python main.py
```

### Environment Configuration

Configure the required environment variables in the appropriate `.env` files before starting the services.

You will need credentials for Supabase and Google Gemini. Never commit API keys, database credentials, or other secrets to version control.

| Service | Variable | Purpose |
|---|---|---|
| Backend (`backend/.env`) | `SUPABASE_URL`, `SUPABASE_KEY` | Supabase Auth and PostgREST queries (including `GET /health/db`) |
| Backend (`backend/.env`) | `SUPABASE_SERVICE_ROLE_KEY` | Server-side only; required for `google_calendar_tokens` (never expose to frontend) |
| Backend (`backend/.env`) | `GOOGLE_API_KEY`, `GROQ_API_KEY`, `ELEVEN_LABS_API_KEY` | AI tutor, quiz, and voice features |

## Health Monitoring & Supabase Keep-Alive

OpenLearning deploys two separate backend services on Render:

- **Node.js Express Backend (`backend/`)**: `https://openlearningbackend.onrender.com` (handles auth, AI routes, and Supabase queries)
- **Python FastAPI Engine (`engine/`)**: `https://openlearning-33qk.onrender.com` (handles syllabus generation and YouTube mapping; has no database connection)

### Health Endpoints

- `GET /health` (Backend & Engine): Lightweight in-process liveness check (`200 OK`). Does not query Supabase.
- `GET /health/db` (Backend only): Executes a lightweight, read-only `SELECT id FROM roadmaps LIMIT 1` query against Supabase via the existing `supabase` client (with a 5s timeout and single-flight overlap protection).
  - Healthy (`200 OK`): `{"status":"ok","database":"connected","timestamp":"..."}`
  - Unhealthy (`503 Service Unavailable`): `{"status":"error","database":"unavailable"}`

### Database Migration Note

`/health/db` queries the existing `public.roadmaps` table (`LLD.md` §5.1) using the backend's `SUPABASE_KEY` so existing Row Level Security (RLS) policies remain enforced and zero user rows are exposed. No schema migration is required on existing deployments. If provisioning a brand-new Supabase project, ensure the `roadmaps` table from `LLD.md` exists with `SELECT` access granted to `anon` (protected by RLS).

### UptimeRobot Configuration

Configure UptimeRobot against the **Node.js Backend** (not the Python Engine URL):

- **Monitor Type:** `HTTP(s) Keyword`
- **Friendly Name:** `OpenLearning Backend + Supabase Keep-Alive`
- **URL:** `https://openlearningbackend.onrender.com/health/db`
- **Keyword:** `connected`
- **Alert When:** Keyword Not Exists (or HTTP status != 200)
- **Monitoring Interval:** `5 minutes` (if available on your UptimeRobot plan)

> **Important:** Supabase Free-plan inactivity pausing is controlled entirely by Supabase. External keep-alive requests via UptimeRobot mitigate inactivity pausing by generating periodic read-only database activity, but do **not** guarantee 100% prevention of project pausing.

### Manual Testing

```bash
# Local backend
curl -i http://localhost:3000/health
curl -i http://localhost:3000/health/db

# Production Render backend
curl -i https://openlearningbackend.onrender.com/health/db
```

Run the backend automated tests:

```bash
cd backend && npm test
```

### Troubleshooting

- **`503 {"status":"error","database":"unavailable"}`**:
  - Check Render logs for structured `db_health_check` JSON entries (`outcome`: `connection_failure`, `query_error`, `timeout`, or `unexpected_error`).
  - Verify `SUPABASE_URL` and `SUPABASE_KEY` are set on the Render backend service.
  - If `outcome` is `query_error` with `code: "PGRST205"`, verify the `roadmaps` table exists in Supabase `public` schema.
  - Check the Supabase Dashboard to see if the Free project is currently paused and resume it manually.
- **404 on `/health/db` on `openlearning-33qk.onrender.com`**: That URL serves the Python AI Engine (`engine/main.py`). Point health/DB checks to `https://openlearningbackend.onrender.com/health/db`.

## Project Documentation

For a deeper understanding of the system architecture, product vision, AI workflows, and technical implementation, refer to:

[PROJECT_DOCUMENTATION.md](./memory-bank/final_docs/PROJECT_DOCUMENTATION.md)

## Contributing

OpenLearning AI was built by **Team Aarambh** for the **AWS AI for Bharat Hackathon**.

Contributions, ideas, and improvements are welcome. Feel free to explore the project, report issues, or submit pull requests.

## License

This project is licensed under the [MIT License](LICENSE).
