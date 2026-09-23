# Architecture — OpenLearning AI

> Generated from graphify knowledge graph (538 nodes · 770 edges · 43 communities) + codebase analysis.

---

## System Overview

**OpenLearning AI** is an AI-powered education platform that turns any topic or paid-course URL into a free, structured, interactive learning roadmap — enriched with YouTube videos, an AI chatbot, and auto-generated quizzes.

```
Browser ←→ Node.js Backend (Express)  ←→ Supabase (Auth + PostgreSQL)
Browser ←→ Python Engine (FastAPI)    ←→ YouTube API / LLMs / Web Scraping
```

---

## Layer Map

### 1. Frontend — `frontend/`

**Stack:** React 18 · TypeScript · Vite · TailwindCSS · React Router · Supabase JS client

#### Pages (`src/pages/`)

| File | Purpose |
|---|---|
| `LandingPage.tsx` | Marketing / entry point |
| `SignIn.jsx` / `SignUp.jsx` | Auth flows (Google OAuth via Supabase) |
| `ChoosePath.jsx` | User selects: topic input or URL extraction |
| `TopicName.jsx` | Enter topic for roadmap generation |
| `GeneratingProgress.jsx` | Loading screen while engine generates roadmap |
| `LearningSpeed.jsx` | Onboarding — sets pace preference |
| `Schedule.jsx` | Study schedule view |
| `Dashboard.jsx` | User roadmap overview and progress |
| `Roadmap.jsx` | Roadmap tree visualization; fetches free books via `fetchBestFreeBook()` |
| `VideoPlayer.jsx` | Embedded YouTube player; hosts `ChatBot` and `QuizGenerator` |
| `Mcq.jsx` | MCQ quiz UI |
| `CommunityChat.jsx` | Community messaging (Supabase Realtime) |

#### Components (`src/components/`)

| File | Purpose |
|---|---|
| `ChatBot.jsx` | Video-scoped AI chat; calls `POST /api/chat` on Node backend |
| `QuizGenerator.jsx` | Generates quiz from transcript; calls `POST /api/quiz/generate` |
| `Sidebar.jsx` | App navigation |
| `MainLayout.jsx` | Shared layout wrapper |
| `OLButton.jsx` / `OLInput.jsx` / `OLCard.jsx` | Custom design-system primitives |
| `SplineSceneBasic.tsx` | 3D Spline animation on landing page |
| `ui/` | Shadcn-style component library: `button`, `card`, `avatar`, `timeline`, `glowing-effect`, `meteors`, `interactive-spotlight`, `testimonial-card`, `testimonials-with-marquee`, `splite` |

#### Lib (`src/lib/`)

| File | Purpose |
|---|---|
| `api.ts` | Axios wrappers — `generateRoadmapFromTopic()`, `generateRoadmapFromUrl()` → Engine; `AUTH_API_BASE`, `ENGINE_API_BASE` constants |
| `learningStorage.ts` | **Central state layer** — `saveRoadmap()`, `getRoadmap()`, `flattenTopics()`, `getCurrentTopic()`, `getProgress()`, `markCurrentTopicComplete()`, `setCurrentTopicIndex()`, `navigateToNextTopic()`, `navigateToPreviousTopic()`, `sendCommunityMessage()`, `getCommunityMessages()` |
| `supabaseClient.ts` | Supabase client init; exports `supabase` and `isSupabaseConfigured` flag |
| `utils.ts` | `cn()` — TailwindCSS class merge utility |

#### Routing (`App.tsx`)
React Router v6 SPA routing. All routes declared in `App.tsx`; auth guard via `isSupabaseConfigured` + session check.

---

### 2. Backend — `backend/`

**Stack:** Node.js · Express · Supabase JS · Google Gemini API (`@google/generative-ai`) · Axios · Prisma Client · dotenv

**Entry point:** `backend/server.js`

#### API Endpoints

| Method | Path | Responsibility |
|---|---|---|
| `POST` | `/auth/signup` | Register user via Supabase Auth |
| `POST` | `/auth/login` | Login via Supabase Auth |
| `GET` | `/auth/oauth/:provider` | Initiate Google OAuth |
| `POST` | `/api/chat` | Context-aware chatbot — sends video transcript + user question to Gemini; answer restricted to transcript content only (hallucination guard) |
| `POST` | `/api/quiz/generate` | Extracts key concepts from transcript; returns MCQ set via Gemini |

**Key globals in `server.js`:** `app` (Express), `supabase` (Supabase client), `genAI` (GoogleGenerativeAI), `model` (Gemini model instance).

**Dev tools:** Jest + Supertest for integration tests (`testPrisma.js` for Prisma connectivity check). Nodemon for development.

---

### 3. Python Engine — `engine/`

**Stack:** Python · FastAPI · LangChain (`langchain-google-genai`, `langchain-core`) · Crawl4AI · BeautifulSoup4 · Pydantic · httpx · requests · `youtubesearchpython` · asyncio · dotenv

**Entry point:** `engine/main.py`

#### API Endpoints

| Method | Path | Responsibility |
|---|---|---|
| `POST` | `/api/generate-roadmap` | Accepts `{ topic, language }` → calls `generate_syllabus()` → enriches with YouTube → returns roadmap JSON |
| `POST` | `/api/extract-course` | Accepts `{ url }` → scrapes syllabus → normalizes via LLM → enriches with YouTube → returns roadmap JSON |

#### Services

**`engine/services/llm_service.py`**
- `generate_syllabus(topic, language)` — LangChain prompt chain → Gemini → structured JSON syllabus.
- System prompt constrains Gemini to output a specific roadmap schema (modules → topics → lessons).

**`engine/services/extractor.py`**
- Pydantic models: `Topic`, `Module`, `CourseRoadmap`
- `extract_roadmap_from_url(url)` — orchestrates crawl + LLM normalization
- `_normalize_url(url)` — URL canonicalization
- `_fetch_fallback_content(url)` — fallback HTTP fetch (requests/httpx) when Crawl4AI fails
- `run_crawler_in_thread(url)` — runs Crawl4AI in a thread (asyncio bridge)
- `_normalize_roadmap(raw)` — post-processes LLM output into `CourseRoadmap`

**`engine/services/youtube_service.py`**
- `enrich_roadmap_with_videos(roadmap)` — maps every topic to a YouTube video
- `fetch_single_video(query)` — primary fetch using `youtubesearchpython`
- `_sync_fetch_video(query)` — synchronous wrapper
- `_fallback_fetch_video(query)` — YouTube Data API v3 fallback
- `_attach_video_to_topic(topic, video)` — attaches video metadata to topic node
- `_parse_duration(duration)` — ISO 8601 duration parser

#### Engine's `main.py` key function
`create_roadmap()` — FastAPI route handler: calls `generate_syllabus()` then `enrich_roadmap_with_videos()` sequentially.

---

### 4. Database — Supabase (PostgreSQL)

**Schema entities** (designed, partially implemented):

```
users         — auth profile, Google OAuth identity
roadmaps      — user-owned generated curricula
topics        — modules/sections inside a roadmap
lectures      — individual lessons with YouTube video link
transcripts   — video transcript text for AI features
quizzes       — quiz definitions tied to a lecture
quiz_attempts — user's answers + scores (used for adaptation)
chat_rooms    — community discussion rooms
chat_messages — messages in community rooms
```

**Relationships:** `User → Roadmap (1:N)` → `Topic (1:N)` → `Lecture (1:N)`

**Indexes:** `user_id`, `roadmap_id`, `lecture_id`

**RLS:** Row Level Security enforced at DB level for per-user data isolation.

**Prisma:** Schema stub in `prisma/schema.prisma` (generator + datasource configured; models not yet defined — currently using Supabase JS SDK directly).

**Current state:** Roadmaps stored in-memory / `localStorage` via `learningStorage.ts`. Supabase persistence is wired for auth and community chat; full roadmap persistence is in progress.

---

## Request Flow — Topic-Based Roadmap

```
User types topic
  → Frontend (TopicName.jsx)
    → api.ts: generateRoadmapFromTopic()  [POST ENGINE_API_BASE/api/generate-roadmap]
      → Engine main.py: create_roadmap()
        → llm_service: generate_syllabus()   [LangChain → Gemini]
        → youtube_service: enrich_roadmap_with_videos()
      ← returns structured roadmap JSON
    → GeneratingProgress.jsx (loading)
  → learningStorage.ts: saveRoadmap()
  → Roadmap.jsx renders tree
```

## Request Flow — URL Extraction

```
User pastes course URL
  → Frontend (ChoosePath.jsx)
    → api.ts: generateRoadmapFromUrl()  [POST ENGINE_API_BASE/api/extract-course]
      → Engine extractor.py: extract_roadmap_from_url()
        → run_crawler_in_thread()  [Crawl4AI / fallback HTTP]
        → llm_service: normalize via Gemini
        → _normalize_roadmap()
        → youtube_service: enrich_roadmap_with_videos()
      ← returns structured roadmap JSON
  → (same as above from learningStorage onward)
```

## Request Flow — AI Chat / Quiz

```
User on VideoPlayer.jsx
  → ChatBot.jsx / QuizGenerator.jsx
    → POST /api/chat  or  POST /api/quiz/generate   [Node backend]
      → Gemini model with transcript as context
      ← structured answer or MCQ set
  → Mcq.jsx renders quiz
```

---

## State Management

| State Type | Where |
|---|---|
| Auth session | Supabase JS (`supabaseClient.ts`) |
| Roadmap data (generated) | `learningStorage.ts` (localStorage-backed) |
| Current topic / progress | `learningStorage.ts` |
| Community messages | Supabase Realtime + `learningStorage.ts` |
| UI / form state | React local state per component |

---

## Security

- **Auth:** Google OAuth via Supabase; JWT-based sessions
- **AI guardrails:** Gemini system prompts on `/api/chat` and `/api/quiz/generate` constrain responses strictly to the provided video transcript — prevents hallucination and out-of-scope answers
- **DB isolation:** Supabase RLS enforces per-user row access
- **No paid content storage:** Scraping only reads structure; video links point to free YouTube content

---

## Graphify Graph Summary (as of last update)

| Metric | Value |
|---|---|
| Total nodes | 538 |
| Total edges | 770 |
| Communities detected | 43 |
| Key bridge nodes | `react`, `react-router-dom`, `dependencies` (high betweenness centrality) |
| Low-cohesion modules flagged | `extractor.py` (0.05), `cn` util cluster (0.08), `App.tsx` (0.09) |

---

## Future Implementation Plan

### Phase 4 — In Progress

| Feature | Notes |
|---|---|
| **Supabase roadmap persistence** | `saveRoadmap()` in `learningStorage.ts` needs to write to Supabase; Prisma schema models need defining |
| **"Mark as Complete" for lessons** | `markCurrentTopicComplete()` exists; backend persistence endpoint needed |
| **Course URL scraping robustness** | Some sites use dynamic rendering; Crawl4AI handles most; JS-heavy sites still fail |
| **YouTube API quota caching** | `youtubesearchpython` is primary; add response-level cache (e.g., Redis or simple in-memory TTL) to reduce quota burn |
| **AI chat latency on long transcripts** | Transcript truncation strategy or chunked context needed |
| **Mobile responsiveness** | Currently desktop-first; TailwindCSS breakpoints needed across pages |

### Phase 5 — Deployment

| Task | Notes |
|---|---|
| Vercel deploy (frontend + backend) | Standard Next/Express Vercel setup |
| Engine hosting | FastAPI needs a persistent host (Railway, Render, or a VPS) — Vercel serverless won't work for FastAPI |
| Supabase RLS audit | Verify all tables have correct per-user policies before public launch |
| Environment variable hardening | Confirm no keys in client bundle; `isSupabaseConfigured` guard already exists |

### Planned Post-MVP Features

| Feature | Approach |
|---|---|
| **Adaptive learning** | Use `quiz_attempts` scores to re-order or re-suggest topics; rule-based triggers (no ML in MVP) |
| **Progress analytics dashboard** | Aggregate `quiz_attempts` + `markCurrentTopicComplete()` events; chart via recharts or a lightweight chart lib |
| **Vector search over transcripts** | Pinecone or Weaviate for semantic retrieval; upgrade `ChatBot` context from full transcript to top-k chunks |
| **Collaborative learning / study groups** | `CommunityChat.jsx` is the foundation; extend with rooms per roadmap |
| **Learning certificates** | Badge system tied to roadmap completion; stored in Supabase |
| **Recommendation models** | Cluster learners by topic + quiz performance; suggest next roadmap (long-term, post-v1) |
| **Mobile-optimized UI** | Responsive redesign; `Schedule.jsx` and `Roadmap.jsx` are the hardest to adapt |
| **Multi-language roadmaps** | Engine `generate_syllabus(topic, language)` already accepts language param; frontend language picker needed |

### Known Technical Debt

| Issue | Location | Upgrade Path |
|---|---|---|
| `learningStorage.ts` does localStorage only | `saveRoadmap()`, `getRoadmap()` | Wire to Supabase tables; keep localStorage as optimistic cache |
| Prisma schema is empty | `prisma/schema.prisma` | Define models: `User`, `Roadmap`, `Topic`, `Lecture`, `Quiz`, `QuizAttempt` |
| `extractor.py` low cohesion (0.05) | `engine/services/extractor.py` | Split crawler logic into `crawler.py`, keep normalizer in `extractor.py` |
| No caching on YouTube fetch | `youtube_service.py` | Add in-process `dict` TTL cache or Redis; mark with `# ponytail: in-memory dict for now, Redis when quota is an issue` |
| `App.tsx` routes not protected | `frontend/src/App.tsx` | Add auth guard HOC or loader to private routes |
| Community chat not scoped to roadmap | `CommunityChat.jsx` | Add `roadmap_id` FK to `chat_rooms` |
