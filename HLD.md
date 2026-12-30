# High-Level Design (HLD) — OpenLearning AI

**Project Name:** OpenLearning AI (*Open Learning OS*)  
**Document Version:** 1.0  
**Primary Sources:** [PROJECT_DOCUMENTATION.md](./memory-bank/final_docs/PROJECT_DOCUMENTATION.md), [architecture.md](./memory-bank/docs/architecture.md), [design.md](./memory-bank/docs/design.md), and `frontend/`, `backend/`, `engine/`.

---

## 1. System Overview & Architectural Philosophy

OpenLearning AI employs a **decoupled, three-service + BaaS (Backend-as-a-Service)** architecture designed to separate interactive real-time user workflows from heavy, asynchronous AI/scraping orchestration:

1. **Frontend Client (`frontend/`):** React 19 + TypeScript + Vite SPA serving the marketing landing page, onboarding wizard, editorial dashboard, interactive roadmap tree, split-screen video studio, calendar scheduler, community chat, and PDF certificate generator.
2. **Interactive & Auth Backend (`backend/`):** Node.js + Express 5 server acting as the authentication gateway, interactive AI API server (scoped chat, quizzes, flashcards, study guides, interview prep, voice STT/LLM/TTS pipeline), and a bidirectional **WebSocket proxy (`/live-proxy`)** for Gemini Live.
3. **AI Orchestration Engine (`engine/`):** Python + FastAPI service specialized in heavy curriculum engineering—running LangChain structured LLM pipelines, headless browser web scraping (Crawl4AI), and concurrent YouTube long-form video discovery.
4. **Data & Identity Platform (Supabase):** Managed PostgreSQL database and Authentication provider (Email/Password + Google OAuth with Calendar scope).

> **Architecture Evolution Note:** Earlier planning notes ([design.md](./memory-bank/docs/design.md)) proposed a monolithic Next.js App Router + Serverless API architecture. The implemented system intentionally evolved into a decoupled **React SPA + Express + FastAPI** topology so that long-running Playwright/Crawl4AI scrapes and stateful WebSocket audio proxies run on persistent compute without serverless execution timeouts.

---

## 2. System Context & Container Architecture

```mermaid
flowchart TB
    subgraph Client["Browser Client (React 19 + Vite + Tailwind v4)"]
        UI["Pages & Studio Components\n(Dashboard, Roadmap, VideoPlayer, Schedule, VoiceTutor)"]
        Storage["learningStorage.ts\n(Supabase SDK + localStorage cache)"]
        PDF["certificateGenerator.js\n(jsPDF Client-Side Render)"]
    end

    subgraph Backend["Node.js Backend (Express 5 + ws) :3000"]
        AuthAPI["Auth Routes\n/auth/signup, /auth/login, /auth/oauth/:provider"]
        AIAPI["Interactive AI Routes\n/api/chat, /api/quiz, /api/flashcards,\n/api/study-guide, /api/interview-questions"]
        VoiceHTTP["Voice Pipeline\n/api/voice-chat (Multer + STT + LLM + TTS)"]
        WSProxy["WebSocket Proxy\nws://.../live-proxy"]
    end

    subgraph Engine["Python AI Engine (FastAPI + Uvicorn) :8000"]
        RoadAPI["/api/generate-roadmap\n/api/extract-course"]
        LLMOrch["llm_service.py\n(Pydantic CourseRoadmap)"]
        Scraper["extractor.py\n(Crawl4AI Thread / curl_cffi + BS4)"]
        YT["youtube_service.py\n(youtubesearchpython / HTML fallback)"]
    end

    subgraph Data["Supabase Managed Cloud"]
        SupaAuth["Supabase Auth\n(JWT + Google OAuth)"]
        PG[("PostgreSQL\nroadmaps, learning_progress,\ncommunity_messages")]
    end

    subgraph External["External APIs & Public Web"]
        InsightsAI["InsightsAI Gateway\n(gemini_3_8_flash)"]
        Gemini["Google Gemini API\n(gemini-3.6-flash / 3.8-flash)"]
        GeminiLive["Gemini Live Bidi WS\n(gemini-2.0-flash-exp)"]
        Groq["Groq API\n(openai/gpt-oss-120b + whisper-large-v3-turbo)"]
        ElevenLabs["ElevenLabs TTS\n(eleven_flash_v2_5)"]
        YouTube["YouTube Public Search & Embed"]
        OpenLib["Open Library & Archive.org"]
        GCal["Google Calendar API v3"]
        TargetWeb["External Course Pages"]
    end

    UI --> Storage
    UI -->|REST| AuthAPI
    UI -->|REST| AIAPI
    UI -->|Multipart Audio| VoiceHTTP
    UI <-->|WS Audio/Control| WSProxy
    UI -->|REST| RoadAPI
    UI -->|Book Search| OpenLib
    UI -->|Calendar Sync| GCal
    UI -->|Iframe Embed| YouTube

    Storage <-->|HTTPS + JWT| PG
    Storage <--> SupaAuth
    AuthAPI <--> SupaAuth

    AIAPI --> InsightsAI
    AIAPI -.->|Fallback 1| Gemini
    AIAPI -.->|Fallback 2| Groq

    VoiceHTTP -->|STT| Groq
    VoiceHTTP -->|Reasoning| InsightsAI
    VoiceHTTP -->|TTS Stream| ElevenLabs
    WSProxy <-->|Server-side Key| GeminiLive

    RoadAPI --> LLMOrch
    RoadAPI --> Scraper
    RoadAPI --> YT
    Scraper -->|Headless / HTTP| TargetWeb
    LLMOrch --> InsightsAI
    LLMOrch -.->|Fallback 1| Gemini
    LLMOrch -.->|Fallback 2| Groq
    Scraper --> InsightsAI
    YT --> YouTube
```

---

## 3. Component Responsibilities

### 3.1 Frontend Client (`frontend/`)
- **Presentation & UX:** Implements the editorial design system (`redesign.css`), 3D landing experience (`SplineSceneBasic.tsx`), skeleton loading states, and split-screen learning studio (`VideoPlayer.jsx`).
- **Route Guarding & OAuth Hydration:** Captures `#access_token` fragments from Supabase OAuth redirects (`OAuthHashHandler`) and enforces session presence via `ProtectedRoute`.
- **Direct BaaS Persistence:** Reads/writes user roadmaps, progress counters (`current_topic_index`, `completed_topics`, `learning_minutes`, `learning_streak`), and community messages directly to Supabase via `@supabase/supabase-js`.
- **Client-Side Integrations:** Queries Open Library for free books (`Roadmap.jsx`), builds `.ics` files and pushes events to Google Calendar (`Schedule.jsx`), and renders downloadable completion certificates (`certificateGenerator.js`).

### 3.2 Node.js Backend (`backend/server.js`)
- **Authentication Facade:** Wraps Supabase Auth for Email/Password signup/login and OAuth redirect URL generation.
- **Interactive AI Gateway:** Generates strictly scoped chat responses, 5-question MCQs, 8–12 flashcards, NotebookLM-style study guides, and technical/DSA interview questions.
- **Resilient LLM Router:** Encapsulates a 3-provider fallback pipeline (`InsightsAI` → `Google Gemini` → `Groq`) so interactive features stay online during single-provider outages or quota exhaustion.
- **Multimodal Voice Hub:**
  1. **HTTP Pipeline (`/api/voice-chat`):** Accepts uploaded audio, transcribes via Groq Whisper, generates a 2–3 sentence course-scoped response, and pipes streaming ElevenLabs MP3 audio back to the browser.
  2. **WebSocket Proxy (`/live-proxy`):** Terminates browser WebSocket upgrades and relays audio/control frames to Google's `BidiGenerateContent` Live API without exposing `GEMINI_LIVE_API_KEY1` to the client.

### 3.3 Python AI Engine (`engine/`)
- **Curriculum Architect (`llm_service.py`):** Produces strictly typed `CourseRoadmap` JSON (`course_title`, `estimated_difficulty`, `modules` → `topics` with 3–4 paragraph descriptions, optimized `youtube_search_query`, `bonus_content`, and >=150-word `transcription`).
- **Course Auditor & Scraper (`extractor.py`):** Canonicalizes external URLs, runs Crawl4AI inside an isolated worker thread/event loop (avoiding Uvicorn event-loop conflicts), falls back to Chrome-impersonated `curl_cffi` + `BeautifulSoup4`, strips marketing noise, injects missing foundational bridge topics (`bonus_content=true`), and normalizes module/topic bounds.
- **Concurrent Video Enrichment (`youtube_service.py`):** Fans out across all roadmap topics using `asyncio.gather()` to find free long-form tutorials (>180 seconds, excluding Shorts) via `youtube-search-python`, with a direct YouTube HTML regex fallback.

### 3.4 Supabase (Auth & PostgreSQL)
- Manages user identity, JWT issuance, OAuth provider tokens (including Google Calendar scope), and relational/JSONB persistence (`roadmaps`, `learning_progress`, `community_messages`).

---

## 4. End-to-End Request Flows

### 4.1 Roadmap Generation Flow (Topic or Course URL)

```mermaid
sequenceDiagram
    actor Learner
    participant FE as Frontend (GeneratingProgress.jsx)
    participant Eng as Python Engine (FastAPI)
    participant Scraper as Extractor (Crawl4AI / curl_cffi)
    participant LLM as LLM Chain (InsightsAI/Gemini/Groq)
    participant YT as YouTube Service
    participant DB as Supabase PostgreSQL

    Learner->>FE: Submit Topic or Course URL + Language
    alt Path A: Topic Input
        FE->>Eng: POST /api/generate-roadmap {topic, language}
        Eng->>LLM: generate_syllabus(topic)
        LLM-->>Eng: Structured CourseRoadmap JSON
    else Path B: Course URL
        FE->>Eng: POST /api/extract-course {url, language}
        Eng->>Scraper: run_crawler_in_thread(url)
        Scraper-->>Eng: Cleaned webpage markdown/text
        Eng->>LLM: Audit, deduplicate, add bridge topics
        LLM-->>Eng: Normalized CourseRoadmap JSON
    end
    Eng->>YT: enrich_roadmap_with_videos(roadmap, language)
    par Concurrent per-topic lookup
        YT-->>Eng: Attach {video_id, title, url, thumbnail} (>180s)
    end
    Eng-->>FE: 200 OK {success: true, data: enriched_roadmap}
    FE->>DB: INSERT roadmaps & UPSERT learning_progress
    DB-->>FE: Persisted row ID
    FE-->>Learner: Redirect to /dashboard
```

### 4.2 Interactive Studio Flow (Chat, Quiz, Flashcards, Study Guide, Interview Prep)

```mermaid
sequenceDiagram
    actor Learner
    participant Studio as VideoPlayer.jsx / Tabs
    participant Node as Node Backend (server.js)
    participant LLM as Fallback Chain (InsightsAI -> Gemini -> Groq)

    Learner->>Studio: Open tab or ask question
    alt Study Guide
        Studio->>Node: POST /api/study-guide/generate {transcription, topicTitle}
    else AI Chat (Scoped)
        Studio->>Node: POST /api/chat {context, question}
    else Verification Quiz
        Studio->>Node: POST /api/quiz/generate {topicTitle}
    else Flashcards
        Studio->>Node: POST /api/flashcards/generate {topicTitle}
    else Interview Prep
        Studio->>Node: POST /api/interview-questions/generate {topicTitle, isDSA}
    end
    Node->>LLM: Execute prompt (JSON mode for structured tools)
    LLM-->>Node: Raw response / JSON
    Node->>Node: Strip fences, parse & validate schema
    Node-->>Studio: 200 OK structured payload (or 502 on invalid AI output)
```

### 4.3 Voice Mentorship Pipelines

```mermaid
sequenceDiagram
    actor Learner
    participant VT as VoiceTutor.jsx
    participant Node as Node Backend
    participant Groq as Groq Whisper STT
    participant LLM as LLM Fallback Chain
    participant EL as ElevenLabs TTS
    participant GL as Gemini Live WS

    rect rgb(245, 245, 245)
        Note over VT,EL: Implemented HTTP Voice Pipeline (/api/voice-chat)
        Learner->>VT: Record audio via MediaRecorder
        VT->>Node: POST /api/voice-chat (FormData: audio + context)
        Node->>Groq: Whisper whisper-large-v3-turbo transcription
        Groq-->>Node: userText
        Node->>LLM: Scoped 2-3 sentence tutor prompt
        LLM-->>Node: aiText
        Node->>EL: POST /v1/text-to-speech/.../stream (eleven_flash_v2_5)
        EL-->>Node: audio/mpeg stream
        Node-->>VT: Stream MP3 + Headers (X-Transcript, X-AI-Response)
        VT-->>Learner: Play audio + animate frequency glow
    end

    rect rgb(235, 245, 245)
        Note over VT,GL: WebSocket Proxy Pipeline (/live-proxy)
        VT->>Node: WS Upgrade /live-proxy?context=...
        Node->>GL: WS Connect (server-side GEMINI_LIVE_API_KEY1)
        Node->>GL: Send setup {model: gemini-2.0-flash-exp, AUDIO, system_instruction}
        VT<-->Node: Bidirectional audio/control JSON frames
        Node<-->GL: Bidirectional relay
    end
```

---

## 5. Data & Storage Architecture

### 5.1 Current vs. Target Schema

The codebase currently operates on a **hybrid JSONB + relational progress** model in Supabase, while [architecture.md](./memory-bank/docs/architecture.md) and [design.md](./memory-bank/docs/design.md) define a normalized relational target schema.

```mermaid
erDiagram
    AUTH_USERS ||--o{ ROADMAPS : owns
    AUTH_USERS ||--|| LEARNING_PROGRESS : tracks
    AUTH_USERS ||--o{ COMMUNITY_MESSAGES : posts
    ROADMAPS ||--o{ LEARNING_PROGRESS : "active roadmap"

    AUTH_USERS {
        uuid id PK
        string email
        jsonb user_metadata
    }
    ROADMAPS {
        uuid id PK
        uuid user_id FK
        string course_title
        string estimated_difficulty
        jsonb raw_json
        timestamptz created_at
    }
    LEARNING_PROGRESS {
        uuid user_id PK
        uuid roadmap_id FK
        int current_topic_index
        int completed_topics
        int learning_minutes
        int learning_streak
        int certificates
        timestamptz updated_at
    }
    COMMUNITY_MESSAGES {
        uuid id PK
        uuid user_id FK
        text content
        timestamptz created_at
    }
```

### 5.2 Client-Side Storage (`localStorage`)
- `token`, `refresh_token`, `user`: Auth session tokens and profile metadata hydrated by `SignIn.jsx`, `OAuthHashHandler`, and `learningStorage.ts`.
- `generation_request`: Transient payload `{ type: 'topic' | 'url', value, language }` written by `TopicName.jsx` / `ChoosePath.jsx` and consumed/deleted by `GeneratingProgress.jsx`.
- `current_topic`: Optional cached context read by `VoiceTutor.jsx`.

### 5.3 Target Normalized Schema (Planned Phase 4+)
To enable granular topic completion tracking, adaptive quiz-score re-routing, and per-roadmap chat rooms, the target schema expands into:
- `users`, `roadmaps`, `topics` (modules), `lectures` (individual topics + YouTube metadata), `transcripts`, `quizzes`, `quiz_attempts`, `chat_rooms`, and `chat_messages` (with `roadmap_id` FK), backed by Prisma ORM (`backend/prisma/schema.prisma`, currently containing only a starter `User` model).

---

## 6. AI Orchestration & Resilience Architecture

### 6.1 Multi-Provider LLM Fallback Chain
Both `backend/server.js` and `engine/services/` implement a cascading fallback strategy to maximize uptime on free-tier quotas:
1. **Primary:** InsightsAI gateway (`gemini_3_8_flash`)
2. **Secondary:** Direct Google Gemini SDK / LangChain (`gemini-3.6-flash` / `gemini-3.8-flash`)
3. **Tertiary:** Groq OpenAI-compatible inference (`openai/gpt-oss-120b`), cycling through multiple API keys (`GROQ_API_KEY`, `GROQ_API_KEY1`).

### 6.2 Web Scraping & Video Discovery Fallbacks
- **Course Scraping (`extractor.py`):** Attempts headless Chromium via `Crawl4AI` in an isolated thread/event loop (`run_crawler_in_thread`); on failure (e.g., anti-bot or browser spawn issues), falls back to `curl_cffi` (`impersonate="chrome120"`) + `BeautifulSoup4` text extraction (capped at 120,000 chars, truncated to 6,000 chars for Groq/InsightsAI).
- **YouTube Discovery (`youtube_service.py`):** Primary `youtube-search-python` query (`limit=10`, filtering `duration > 180s` to eliminate Shorts); falls back to direct HTTP scrape of `youtube.com/results` extracting 11-char `videoId` tokens via regex—requiring **zero YouTube Data API v3 quota**.

### 6.3 Hallucination & Scope Guardrails
- **System Prompt Confinement:** `/api/chat`, `/api/voice-chat`, and `/live-proxy` inject the active course outline into the system prompt and enforce a strict refusal string when learners ask off-topic questions.
- **Schema Validation:** Engine uses Pydantic (`CourseRoadmap`), while Node backend strips markdown fences and validates JSON array lengths, option counts (4 choices `A–D`), and required fields before returning HTTP `200` (returning `502 Bad Gateway` on malformed AI JSON).

---

## 7. Security Architecture

| Layer | Mechanism | Notes / Hardening Status |
|---|---|---|
| **Authentication** | Supabase Auth (Email/Password + Google OAuth2) | JWT stored client-side; `OAuthHashHandler` strips `#access_token` from URL bar |
| **Database Access** | Supabase Row Level Security (RLS) | Enforces `user_id` ownership on `roadmaps` and `learning_progress` |
| **API Secret Isolation** | Server-side `.env` variables | `GOOGLE_API_KEY`, `GEMINI_LIVE_API_KEY1`, `GROQ_API_KEY*`, `ELEVEN_LABS_API_KEY` remain exclusively on Node/Python servers |
| **CORS Policy** | Explicit origin allowlists | Express allows `FRONTEND_URL` + `*.vercel.app`; FastAPI allows `FRONTEND_ORIGINS` |
| **Content Copyright** | Structure-only scraping + YouTube embeds | No copyrighted videos or paid course files are stored or re-hosted |
| **Known Security Gap** | Backend `/api/*` JWT verification | Express `/api/*` endpoints currently do not validate the caller's Supabase JWT `Authorization` header (recommended before public scale) |

---

## 8. Deployment & Infrastructure Topology

```mermaid
flowchart LR
    User((Learner Browser)) -->|HTTPS| Vercel["Vercel CDN\n(React Vite Static Bundle)"]
    Vercel -->|REST / WS| RenderNode["Render Web Service\nopenlearning-backend (Node :10000)"]
    Vercel -->|REST| RenderPy["Render Web Service\nopenlearning-engine (Python :10000)"]
    Vercel -->|Auth + DB| Supa["Supabase Cloud\n(Auth + PostgreSQL)"]
    Uptime["UptimeRobot / Monitor"] -.->|GET /health/db| RenderNode
    Uptime -.->|GET /health| RenderPy
```

- **Local Development Orchestration:** Root `package.json` runs `concurrently` across `backend` (`nodemon server.js` on `:3000`), `frontend` (`vite` on `:5173`), and `engine` (`.venv/bin/uvicorn main:app --reload --port 8000`).
- **Production Deployment (`render.yaml`):** Both `backend/render.yaml` (`openlearningbackend.onrender.com`) and `engine/render.yaml` (`openlearning-33qk.onrender.com`) target Render web services on port `10000`. The Node.js backend exposes `/health` (liveness) and `/health/db` (read-only Supabase keep-alive check), while the Python engine exposes `/health` (liveness).

---

## 9. Scalability, Bottlenecks & Architectural Risks

### Key Bottlenecks
1. **Sequential LLM + Parallel YouTube Generation Latency:** Roadmap creation blocks HTTP until both syllabus generation and all topic video lookups complete (15–45s). *Mitigation:* Streaming SSE/WebSocket progress or background job queue + Redis/in-memory TTL cache for YouTube queries.
2. **Headless Browser Memory Footprint:** `Crawl4AI` (Playwright/Chromium) can exhaust 512MB free-tier Render RAM under concurrent `/api/extract-course` requests. *Mitigation:* Worker concurrency limits or external browserless service.
3. **Large Course Context Windows:** Passing full transcripts into chat/study-guide prompts increases latency and token cost. *Mitigation:* Chunked retrieval / `pgvector` embeddings.

### Structural Observations (from Graphify & Code Audit)
- `extractor.py` exhibits low module cohesion (0.05 in Graphify report) because URL normalization, Playwright threading, HTTP fallback, and LLM prompting co-reside in one file—recommended split into `crawler.py` and `extractor.py`.
- `VoiceTutor.jsx` defaults `BACKEND_URL` to `http://localhost:8000` (the Python Engine port) instead of `http://localhost:3000` (the Node Backend hosting `/api/voice-chat`), causing local voice requests to fail unless `VITE_BACKEND_URL` is explicitly set.
