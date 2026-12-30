# Low-Level Design (LLD) — OpenLearning AI

**Project Name:** OpenLearning AI (*Open Learning OS*)  
**Document Version:** 1.0  
**Scope:** Exact module structure, data schemas, API contracts, internal algorithms, state management, environment configuration, and verified technical debt across `frontend/`, `backend/`, and `engine/`.

---

## 1. Repository Layout

```text
OpenLearning/
├── package.json                    # Root concurrently dev runner (backend:3000, frontend:5173, engine:8000)
├── frontend/                       # React 19 + TypeScript + Vite + TailwindCSS v4 SPA
│   ├── package.json
│   └── src/
│       ├── App.tsx                 # Router, OAuthHashHandler, ProtectedRoute, RedesignLayout
│       ├── redesign.css            # Design system tokens (colors, spacing, radii, grid canvas)
│       ├── lib/
│       │   ├── api.ts              # Engine HTTP client (generateRoadmapFromTopic, generateRoadmapFromUrl)
│       │   ├── supabaseClient.ts   # Supabase JS singleton + isSupabaseConfigured guard
│       │   ├── learningStorage.ts  # Supabase CRUD for roadmaps, learning_progress, community_messages
│       │   ├── certificateGenerator.js # jsPDF A4 landscape certificate generator
│       │   └── utils.ts            # cn() Tailwind class merger + display helpers
│       ├── pages/                  # Route-level views (13 pages)
│       └── components/             # Studio tabs, VoiceTutor, GlobalChatBot, Sidebar, MainLayout, ui/
├── backend/                        # Node.js + Express 5 + ws Interactive & Auth Server
│   ├── package.json
│   ├── render.yaml                 # Render deployment manifest (PORT=10000)
│   ├── server.js                   # All REST routes, LLM fallback chain, Multer voice pipeline, WS /live-proxy
│   └── prisma/
│       └── schema.prisma           # PostgreSQL datasource + starter User model
└── engine/                         # Python + FastAPI AI Orchestration Engine
    ├── requirements.txt
    ├── render.yaml                 # Render deployment manifest (uvicorn main:app --port $PORT)
    ├── main.py                     # FastAPI app, CORS, /health, /api/generate-roadmap, /api/extract-course
    └── services/
        ├── llm_service.py          # CourseRoadmap Pydantic schema + InsightsAI/Gemini/Groq syllabus builder
        ├── extractor.py            # URL normalizer, Crawl4AI thread runner, curl_cffi fallback, roadmap auditor
        └── youtube_service.py      # Async concurrent YouTube tutorial fetcher (>180s non-Shorts filter)
```

---

## 2. Frontend Low-Level Design (`frontend/`)

### 2.1 Routing & Guards (`frontend/src/App.tsx`)

| Route | Guard | Layout | Component | Purpose |
|---|---|---|---|---|
| `/` | Public | None (Full-page) | `SplineSceneBasic` + `LandingPage` | 3D Spline hero & marketing page |
| `/signup`, `/signin` | Public | `RedesignLayout` | `SignUp`, `SignIn` | Email/Password & Google OAuth |
| `/learning-speed` | `ProtectedRoute` | `RedesignLayout` | `LearningSpeed` | Onboarding Step 1 (Velocity) |
| `/choose-path` | `ProtectedRoute` | `RedesignLayout` | `ChoosePath` | Onboarding Step 2 (Topic vs URL) |
| `/topic-name` | `ProtectedRoute` | `RedesignLayout` | `TopicName` | Onboarding Step 3 (Topic + Language) |
| `/generating-progress` | `ProtectedRoute` | `RedesignLayout` | `GeneratingProgress` | Step 4 (Engine call + DB save) |
| `/dashboard` | `ProtectedRoute` | `MainLayout` | `Dashboard` | Metrics, active course, certificate |
| `/roadmap` | `ProtectedRoute` | `MainLayout` | `Roadmap` | Interactive tree + Open Library books |
| `/video-player` | `ProtectedRoute` | `MainLayout` | `VideoPlayer` | 65/35 Split studio + 6 AI tabs |
| `/mcq` | `ProtectedRoute` | `MainLayout` | `Mcq` | Quick structural practice quiz |
| `/schedule` | `ProtectedRoute` | `MainLayout` | `Schedule` | Study planner, `.ics` & Google Calendar |
| `/community` | `ProtectedRoute` | `MainLayout` | `CommunityChat` | Global peer chat board |

- **`OAuthHashHandler`:** Parses `location.hash` for `access_token`, writes `localStorage.token`, queries `supabase.auth.getUser(accessToken)` to cache `localStorage.user`, and cleans the URL via `window.history.replaceState`.
- **`ProtectedRoute`:** Hydrates `localStorage.token` from URL hash if present; checks `Boolean(localStorage.getItem('token'))` and redirects to `/signin` preserving `state.from`.

### 2.2 State & Persistence Layer (`frontend/src/lib/learningStorage.ts`)

| Function | Signature | Supabase Operation | Notes |
|---|---|---|---|
| `getUserId` | `() => Promise<string \| null>` | `supabase.auth.getSession()` / `getUser()` | Hydrates Supabase client from `localStorage.token` & `refresh_token` if session is missing |
| `flattenTopics` | `(roadmap: any) => FlattenedTopic[]` | Pure transform | Attaches `module_title`, `module_index`, `topic_index` |
| `saveRoadmap` | `(roadmap: any) => Promise<void>` | `INSERT roadmaps` + `UPSERT learning_progress` | Upserts `learning_progress` `onConflict: 'user_id'`, resetting `current_topic_index: 0`, `completed_topics: 0` |
| `getRoadmap` | `() => Promise<Roadmap \| null>` | `SELECT ... FROM roadmaps ORDER BY created_at DESC LIMIT 1` | Returns `raw_json` merged with `_roadmap_id`, `course_title`, `estimated_difficulty` |
| `getProgress` | `() => Promise<Progress>` | `SELECT ... FROM learning_progress WHERE user_id = ...` | Returns `{ current_topic_index, completed_topics, learning_minutes, learning_streak, certificates }` |
| `getCurrentTopic` | `() => Promise<CurrentTopicState>` | Composes `getRoadmap()`, `flattenTopics()`, `getProgress()` | Resolves `topics[currentIndex] \|\| topics[0] \|\| null` |
| `markCurrentTopicComplete` | `() => Promise<void>` | `UPSERT learning_progress` | Advances `current_topic_index` by 1 (clamped), increments `completed_topics`, adds `+20` to `learning_minutes` |
| `setCurrentTopicIndex` | `(topicIndex: number) => Promise<void>` | `UPSERT learning_progress` | Sets active lesson pointer |
| `navigateToNextTopic` / `Previous` | `() => Promise<number>` | Calls `setCurrentTopicIndex` | Bounds-checked against `0..totalTopics - 1` |
| `getCommunityMessages` | `(limit = 50) => Promise<Message[]>` | `SELECT id, user_id, content, created_at FROM community_messages` | Ordered ascending by `created_at` |
| `sendCommunityMessage` | `(content: string) => Promise<void>` | `INSERT INTO community_messages` | Inserts `{ user_id, content }` |
| `getCertificateData` | `() => Promise<{userName, courseTitle}>` | `supabase.auth.getSession()` + `getRoadmap()` | Extracts display first name from `user_metadata` or email |

### 2.3 API Client (`frontend/src/lib/api.ts`)
- Constants: `AUTH_API_BASE = VITE_BACKEND_URL || 'http://localhost:3000'`, `ENGINE_API_BASE = VITE_ENGINE_URL || 'http://localhost:8000'`.
- `generateRoadmapFromTopic(topic, language?)` → `POST ${ENGINE_BASE_URL}/api/generate-roadmap`.
- `generateRoadmapFromUrl(url, language?)` → `POST ${ENGINE_BASE_URL}/api/extract-course`.

### 2.4 Key Component Algorithms & Behaviors

1. **Free Book Scoring (`Roadmap.jsx` → `fetchBestFreeBook`):**
   - Strips stop words from `topicTitle` and tries up to 4 query formulations against `https://openlibrary.org/search.json?q=...&language=eng&limit=30`.
   - Scores each returned document: `+60` if Internet Archive ID (`ia.length > 0`) exists, `+35` if `ebook_access` is `public` or `borrowable`, `+10` per keyword in title, `+6` per keyword in subject, `+8` if title contains `handbook`/`textbook`/`guide`.
   - Resolves link to `https://archive.org/details/${ia[0]}` when available, else Open Library work/search URL.

2. **Study Schedule & Calendar Sync (`Schedule.jsx`):**
   - `buildSchedule()`: Starts at `tomorrow`, skips weekdays in `excludedDays` (default `[0, 6]` Sun/Sat), packs `unitsPerDay` sequential topics per active day.
   - `handleDownloadFullPlan()`: Serializes `VCALENDAR` 2.0 `VEVENT` blocks (1-hour duration starting at `timeSlot + topicIndex` hours) into a downloadable `.ics` blob.
   - `handleAutomaticCalendarImport()`: Checks `session.provider_token`; if absent, triggers `supabase.auth.signInWithOAuth({ provider: 'google', options: { scopes: 'https://www.googleapis.com/auth/calendar.events', redirectTo: '.../schedule?calendar_import=1' } })`, then `POST`s each event to `https://www.googleapis.com/calendar/v3/calendars/primary/events`.

3. **Studio AI Tabs (`VideoPlayer.jsx` & `components/`):**
   - `StudyGuide.jsx`, `QuizGenerator.jsx`, `Flashcards.jsx`, and `InterviewQuestions.jsx` all enforce a **60-second `AbortController` timeout** and cancel stale requests on `topicTitle` change or unmount.
   - `VideoPlayer.jsx` detects DSA courses via regex `/dsa|data structure|algorithm/i.test(course_title)` and passes `isDSA` to `InterviewQuestions.jsx`.
   - `VoiceTutor.jsx`: Uses Web Audio API `AnalyserNode` (`fftSize: 256`) at `requestAnimationFrame` to smooth `amplitude` (`0.75 * prev + 0.25 * raw`), driving dynamic radial glow + Lottie speed (`idle: 0.4`, `recording: 1.0`, `processing: 0.5`, `speaking: 1.2`). Negotiates `MediaRecorder` MIME (`audio/webm;codecs=opus` → `audio/webm` → `audio/ogg;codecs=opus` → `audio/mp4`).

4. **Certificate Renderer (`certificateGenerator.js`):**
   - Creates a `jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' })` document (`842 x 595 pt`) styled with `#F4F0E4` fill, `#537D96` 12pt outer border, `#44A194` 2pt inner border, and saves `Certificate_<sanitized_course>.pdf`.

---

## 3. Node.js Backend Low-Level Design (`backend/server.js`)

### 3.1 Server & Middleware Setup
- **Runtime:** Express `5.2.1` wrapped in Node `http.createServer(app)` on `process.env.PORT || 3000` (Render manifest sets `10000`).
- **CORS:** Allows `process.env.FRONTEND_URL || 'http://localhost:5173'`, any `*.vercel.app` origin, and requests with no `Origin` header (`credentials: true`).
- **Parsers:** `bodyParser.json()` and `multer({ storage: multer.memoryStorage() })` for audio uploads.

### 3.2 LLM Routing & Fallback Implementation
- **Gemini Instances (`@google/generative-ai`):**
  - `model`: `gemini-3.6-flash`
  - `proModel`: `gemini-3.8-flash` (used by `/api/voice-chat`)
  - `quizModel`: `gemini-3.6-flash` with `generationConfig: { responseMimeType: 'application/json', temperature: 0.4 }`
- **`generateWithFallback(geminiModel, prompt, json = false, maxTokens = 4096)`:**
  1. Calls `insightsAiGenerate(sys, prompt, json)` → `POST https://insights-ai.info/api/apps/6960af55d740f6d891a60e24/integration-endpoints/Core/InvokeLLM` (`model: "gemini_3_8_flash"`).
  2. On error, calls `geminiModel.generateContent(prompt)`.
  3. On error, calls `groqGenerate(sys, prompt, json, maxTokens)` → `POST https://api.groq.com/openai/v1/chat/completions` (`model: "openai/gpt-oss-120b"`, `temperature: 0.4`), iterating `GROQ_KEYS = [GROQ_API_KEY, GROQ_API_KEY1]`.

### 3.3 REST API Contracts

| Method & Path | Request Body / Params | Validation & Processing | Success Response (`200`) | Error Codes |
|---|---|---|---|---|
| `GET /health` | None | In-process liveness check (no DB query) | `{ status: "ok", service: "backend", timestamp }` | — |
| `GET /health/db` | None | Read-only `roadmaps` `SELECT id LIMIT 1` via `supabase` (5s timeout, single-flight overlap guard) | `{ status: "ok", database: "connected", timestamp }` | `503 { status: "error", database: "unavailable" }` |
| `POST /auth/signup` | `{ email, password }` | `supabase.auth.signUp()` | `{ user, session }` | `400 { error }` |
| `POST /auth/login` | `{ email, password }` | `supabase.auth.signInWithPassword()` | `{ user, session }` | `401 { error }` |
| `GET /auth/oauth/:provider` | Param `provider`, query `next` (must start with `/`) | `supabase.auth.signInWithOAuth({ redirectTo })` | `{ url }` | `400 { error }` |
| `POST /api/chat` | `{ context?, question }` | Requires `question`; injects strict scope-refusal prompt | `{ answer: string }` | `400`, `500` |
| `POST /api/quiz/generate` | `{ topicTitle }` | Strips code fences; validates `options.length === 4` & `correctAnswer in [A,B,C,D]`; caps at 5 | `{ questions: [{ id, question, options[4], correctAnswer, explanation }] }` | `400`, `500`, `502` |
| `POST /api/interview-questions/generate` | `{ topicTitle, isDSA? }` | Appends LeetCode link instruction if `isDSA`; validates `question` & `answer`; caps at 7 | `{ questions: [{ id, question, answer, leetcodeLink? }] }` | `400`, `500`, `502` |
| `POST /api/flashcards/generate` | `{ topicTitle }` | Validates `front` & `back`; normalizes `difficulty` (`easy\|medium\|hard`, default `medium`); caps at 12 | `{ flashcards: [{ id, front, back, difficulty }] }` | `400`, `500`, `502` |
| `POST /api/study-guide/generate` | `{ transcription, topicTitle }` | Requires both fields; parses `keyTopics`, `summary`, `suggestedQuestions` | `{ keyTopics: [{ title, explanation }], summary, suggestedQuestions: string[] }` | `400`, `500`, `502` |
| `POST /api/voice-chat` | Multipart `audio` file or `text`, plus `context` | 1) If no `text`, Groq Whisper `whisper-large-v3-turbo` STT; 2) `proModel` scoped prompt (context sliced to 600 chars, maxTokens 300); 3) ElevenLabs `eleven_flash_v2_5` stream (`EXAVITQu4vr4xnSDxMaL`) | Binary `audio/mpeg` stream + headers `X-Transcript`, `X-AI-Response` (URI-encoded) | `400`, `500` |

### 3.4 WebSocket Live Proxy (`/live-proxy`)
- Attached to `server.on('upgrade')` using `WebSocket.Server({ noServer: true })`; non-`/live-proxy` upgrades call `socket.destroy()`.
- On connection:
  1. Decodes `?context=` query param into `strictSystemInstruction`.
  2. Opens upstream WebSocket to `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${GEMINI_LIVE_API_KEY1}`.
  3. On upstream `open`, sends initial JSON setup frame: `{ setup: { model: 'models/gemini-2.0-flash-exp', generation_config: { response_modalities: ['AUDIO'] }, system_instruction: { parts: [{ text: strictSystemInstruction }] } } }`.
  4. Bidirectional frame relay between `clientWs` and `geminiWs` with symmetrical `close` and `error` teardown.

---

## 4. Python AI Engine Low-Level Design (`engine/`)

### 4.1 FastAPI Application (`engine/main.py`)
- **CORS:** Configured via `FRONTEND_ORIGINS` env var (defaults to `http://localhost:5173,http://localhost:3000`).
- **Endpoints:**
  - `GET /health` → `{ status: "ok", service: "engine", timestamp }`
  - `POST /api/generate-roadmap` (`TopicRequest: { topic: str, language: str | None = None }`): Validates non-empty `topic` (`400`), calls `await generate_syllabus(request.topic)`, then `await enrich_roadmap_with_videos(extracted_data, request.language)`, returns `{ "success": True, "data": enriched_data }`.
  - `POST /api/extract-course` (`UrlRequest: { url: str, language: str | None = None }`): Validates non-empty `url` (`400`), calls `await extract_roadmap_from_url(request.url)`, then `await enrich_roadmap_with_videos(extracted_data, request.language)`, returns `{ "success": True, "data": enriched_data }` (`502` on failure).

### 4.2 Pydantic Schemas

| Model | `llm_service.py` Fields | `extractor.py` Fields |
|---|---|---|
| `Topic` | `title`, `description` (3–4 paragraphs), `youtube_search_query`, `bonus_content: bool`, `transcription` (>=150 words) | `title`, `description` (1–2 sentences), `youtube_search_query`, `bonus_content: bool` |
| `Module` | `module_title: str`, `topics: List[Topic]` (3–6 items) | `module_title: str`, `topics: List[Topic]` (3–6 items) |
| `CourseRoadmap` | `course_title`, `estimated_difficulty`, `modules: List[Module]` (4–6 modules) | `course_title`, `estimated_difficulty`, `modules: List[Module]` (5–8 modules) |

### 4.3 Syllabus Generation (`engine/services/llm_service.py`)
- Cascade order: `_insightsai_generate_syllabus(topic)` (`httpx.AsyncClient`, 60s timeout) → `ChatGoogleGenerativeAI(model="gemini-3.6-flash", temperature=0.4, max_retries=2).with_structured_output(CourseRoadmap)` → `_groq_generate_syllabus(topic)` (`openai/gpt-oss-120b` via `AsyncOpenAI`, keys `GROQ_API_KEY`, `GROQ_API_KEY1`).
- Note: `_groq_generate_syllabus` falls back to `_insightsai_generate_syllabus` if all Groq keys fail.

### 4.4 Course Extraction & Normalization (`engine/services/extractor.py`)
1. `_normalize_url(raw_url)`: Prepends `https://` if missing; strips URL fragment via `urlsplit`/`urlunsplit`.
2. `run_crawler_in_thread(url)`: Executed via `asyncio.to_thread`. Sets `WindowsProactorEventLoopPolicy` on `win32`, creates an isolated `asyncio.new_event_loop()`, runs `AsyncWebCrawler(BrowserConfig(headless=True))` with `CacheMode.BYPASS`, returns `result.markdown`.
3. `_fetch_fallback_content(url)`: Triggered if Crawl4AI fails. Uses `curl_cffi.requests.AsyncSession(impersonate="chrome120", timeout=30)`, decomposes `<script>`, `<style>`, `<noscript>`, collapses whitespace, truncates to `120,000` chars.
4. LLM Auditing Cascade: `_insightsai_extract_roadmap(page_content[:6000])` → LangChain `structured_llm` (`gemini-3.6-flash`, `temperature=0.2`) → `_groq_extract_roadmap(page_content[:6000])`.
5. `_normalize_roadmap(roadmap, max_modules=8, max_topics_per_module=6)`: Provides safe defaults (`Module N`, `Untitled Topic`), strips whitespace, collapses whitespace in `youtube_search_query` and caps at `140` chars, drops empty modules.

### 4.5 Concurrent YouTube Video Enrichment (`engine/services/youtube_service.py`)
- `enrich_roadmap_with_videos(roadmap_data, language=None)`: Collects coroutines for every `(module, topic)` and executes them concurrently via `asyncio.gather(*tasks)`.
- `fetch_single_video(query, language=None)`: Appends `" in {language} language"` if `language` is provided, appends `" -shorts long form tutorial"`, and executes `_sync_fetch_video` in a worker thread (`asyncio.to_thread`).
- `_sync_fetch_video(query)`:
  1. Queries `VideosSearch(query, limit=10)` from `youtube-search-python`.
  2. Iterates results and parses `duration` via `_parse_duration()` (`HH:MM:SS` / `MM:SS` → seconds). Returns the first video with `duration_sec > 180` (`{ video_id, title, url, thumbnail }`).
  3. On exception or no match >180s, calls `_fallback_fetch_video(query)` which performs `requests.get("https://www.youtube.com/results?search_query=...", timeout=10)` and extracts the first 11-char `"videoId":"..."` via regex.

---

## 5. Database Schema Specifications

### 5.1 Active Supabase Tables (Queried by `learningStorage.ts`)

```sql
-- 1. User-generated curricula
CREATE TABLE roadmaps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_title TEXT NOT NULL,
  estimated_difficulty TEXT NOT NULL DEFAULT 'Beginner',
  raw_json JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_roadmaps_user_created ON roadmaps(user_id, created_at DESC);

-- 2. Active learning progress (1 row per user in current implementation)
CREATE TABLE learning_progress (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  roadmap_id UUID REFERENCES roadmaps(id) ON DELETE SET NULL,
  current_topic_index INT NOT NULL DEFAULT 0,
  completed_topics INT NOT NULL DEFAULT 0,
  learning_minutes INT NOT NULL DEFAULT 0,
  learning_streak INT NOT NULL DEFAULT 0,
  certificates INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Global community chat messages
CREATE TABLE community_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_community_messages_created ON community_messages(created_at ASC);
```

### 5.2 Target Normalized Extensions (Phase 4+ / Prisma Migration)
`backend/prisma/schema.prisma` currently contains only the PostgreSQL datasource and a starter `User` model (`id`, `email`, `createdAt`). Planned normalized models include `Roadmap`, `Topic`, `Lecture`, `Transcript`, `Quiz`, `QuizAttempt`, `ChatRoom`, and `ChatMessage` (with `roadmap_id` FK and `(user_id, roadmap_id)` composite unique constraint on `learning_progress`).

---

## 6. Environment Variables Matrix

| Service | Variable | Required | Default / Purpose |
|---|---|---|---|
| **Frontend** | `VITE_SUPABASE_URL` | Yes | Supabase project URL (`supabaseClient.ts`) |
| **Frontend** | `VITE_SUPABASE_ANON_KEY` | Yes | Supabase anonymous public key |
| **Frontend** | `VITE_BACKEND_URL` | Prod | Node backend base URL (defaults to `:3000` in most files; see §7) |
| **Frontend** | `VITE_ENGINE_URL` | Prod | Python engine base URL (defaults to `http://localhost:8000`) |
| **Backend** | `PORT` | No | `3000` locally, `10000` on Render |
| **Backend** | `FRONTEND_URL` | Prod | CORS allowlist origin (default `http://localhost:5173`) |
| **Backend** | `SUPABASE_URL`, `SUPABASE_KEY` | Yes | Supabase client initialization |
| **Backend** | `GOOGLE_API_KEY` | Yes | Gemini `gemini-3.6-flash` & `gemini-3.8-flash` |
| **Backend** | `GEMINI_LIVE_API_KEY1` | Voice WS | Gemini Live `BidiGenerateContent` WebSocket key |
| **Backend** | `GROQ_API_KEY`, `GROQ_API_KEY1` | Fallback/STT | Groq LLM fallback & Whisper STT |
| **Backend** | `ELEVEN_LABS_API_KEY` | Voice HTTP | ElevenLabs TTS streaming API key |
| **Engine** | `FRONTEND_ORIGINS` | Prod | Comma-separated CORS origins (default `http://localhost:5173,http://localhost:3000`) |
| **Engine** | `GOOGLE_API_KEY` | Yes | LangChain `ChatGoogleGenerativeAI` key |
| **Engine** | `GROQ_API_KEY`, `GROQ_API_KEY1` | Fallback | Groq `AsyncOpenAI` fallback keys |

---

## 7. Verified Implementation Defects & Technical Debt Register

The following concrete discrepancies were identified during codebase inspection and should be prioritized in Phase 4 hardening:

| ID | Location | Issue | Remediation |
|---|---|---|---|
| **TD-01** | `frontend/src/components/VoiceTutor.jsx:7` | `BACKEND_URL` falls back to `http://localhost:8000` (Python Engine) instead of `http://localhost:3000` (Node Backend hosting `/api/voice-chat`). | Change fallback to `http://localhost:3000` or import `AUTH_API_BASE` from `@/lib/api`. |
| **TD-02** | `engine/main.py:51` | `create_roadmap` accepts `request.language` but calls `generate_syllabus(request.topic)` without passing `language`, so syllabus text stays English. | Update `generate_syllabus(topic, language=None)` to localize titles/descriptions when requested. |
| **TD-03** | `frontend/src/pages/LearningSpeed.jsx` | Selected mode (`accelerator`, `explorer`, `community`) is local state only and never persisted or passed to the Engine. | Persist selection in `localStorage` / user profile and parameterize module count/depth in `llm_service.py`. |
| **TD-04** | `frontend/src/pages/Mcq.jsx` | `/mcq` route generates deterministic client-side questions from topic/module titles rather than calling `/api/quiz/generate`. | Wire `Mcq.jsx` to `/api/quiz/generate` (matching `QuizGenerator.jsx`) and persist scores. |
| **TD-05** | `backend/server.js` (`/api/*`) | AI endpoints lack JWT verification middleware; any caller passing CORS can invoke paid LLM/TTS quotas. | Add Express auth middleware verifying Supabase JWT via `supabase.auth.getUser(token)` + rate limiting. |
| **TD-06** | `frontend/src/lib/learningStorage.ts:77` | `learning_progress` upserts with `onConflict: 'user_id'`, overwriting progress whenever a new roadmap is generated. | Change primary/conflict key to `(user_id, roadmap_id)` to support multiple concurrent roadmaps. |
| **TD-07** | `frontend/src/components/GlobalChatBot.jsx:93,118` | Header and user bubbles combine `bg-[var(--color-surface-strong)]` (`#EDEAE3` light beige) with `text-[var(--color-on-primary)]` (`#ffffff`), causing low text contrast. | Use `bg-[var(--color-primary)]` or dark ink text `text-[var(--color-ink)]`. |
| **TD-08** | `engine/services/extractor.py` | Crawler threading, `curl_cffi` fallback, LLM auditing, and normalization live in one file (Graphify cohesion `0.05`). | Split headless/HTTP crawling into `engine/services/crawler.py`. |
