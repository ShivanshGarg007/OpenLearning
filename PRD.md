# Product Requirements Document (PRD) — OpenLearning AI

**Project Name:** OpenLearning AI (*OpenLearning AI*)  
**Team:** Team Aarambh (AWS AI for Bharat Hackathon)  
**Document Version:** 1.0  
**Status:** MVP Functional (Phase 4 In Progress)  
**Primary Sources:** [PROJECT_DOCUMENTATION.md](./memory-bank/final_docs/PROJECT_DOCUMENTATION.md), [DESIGN.md](./memory-bank/final_docs/DESIGN.md), [requirement.md](./memory-bank/docs/requirement.md), and the live codebase (`frontend/`, `backend/`, `engine/`).

---

## 1. Executive Summary & Vision

**OpenLearning AI** is an AI-powered educational operating system built on a core thesis: *the world's knowledge is already freely accessible on platforms like YouTube, Open Library, and technical documentation sites, while the structured curriculum required to master it is locked behind expensive paywalls.*

OpenLearning acts as an **Intelligent Aggregation Layer** that separates curriculum **structure** from video/content **hosting**. By orchestrating LLMs, automated web scraping, and public media search, the platform converts any user-entered topic or paid course URL into a university-grade syllabus mapped to free, long-form educational videos, augmented with an AI tutor, voice mentorship, study guides, flashcards, verification quizzes, interview preparation, study scheduling, community discussion, and completion certificates.

### Strategic Value Proposition
- **Near-Zero Content Hosting Cost:** Streams embedded public YouTube videos and links to open-access books/articles rather than storing proprietary video files.
- **Paywall Bypass via Structure Extraction:** Clones and improves upon the syllabus structure of paid courses using publicly available equivalents.
- **Active, Verified Learning:** Replaces passive video watching ("tutorial hell") with transcript-grounded AI tutoring, study guides, flashcards, and quizzes.

---

## 2. Problem Statement

Self-taught learners and students—especially in emerging markets—face three systemic barriers:

1. **The Paywall Barrier (Capital Inefficiency):** Bootcamps and MOOC platforms charge hundreds to thousands of dollars for curated roadmaps around concepts already taught freely online. Learners pay for *structure and accountability*, not exclusive facts.
2. **Information Entropy ("Tutorial Hell"):** Without a progressive sequence of prerequisites and milestones, self-learners lose hours deciding what to watch next, jumping between disjointed tutorials, and accumulating foundational knowledge gaps.
3. **Cognitive Isolation:** Free video playlists lack feedback loops. When a learner gets stuck, there is no instructor to clarify concepts, no structured recall or assessment mechanism, no personalized study schedule, and no peer community—driving high drop-off rates.

---

## 3. Target Personas & User Roles

### 3.1 Primary Personas
| Persona | Context | Core Need | How OpenLearning Helps |
|---|---|---|---|
| **Students in Emerging Markets** | University students or self-taught developers with limited budgets and reliable browser access | Parity with paid US/global coding bootcamps at zero cost | Instant structured roadmaps, free English/Hindi video matching, DSA interview prep, and completion certificates |
| **Career Pivoters** | Working professionals transitioning into software, AI, or design | Time-boxed, predictable study plans around a full-time job | Course URL syllabus cloning, personalized daily study schedule with Google Calendar / `.ics` sync |
| **Lifelong Learners** | Curious individuals exploring specialized domains (e.g., Quantum Computing, World History, Financial Literacy) | University-grade structure with flexible self-pacing | Topic-to-roadmap generation, deep-dive study guides, and conversational voice/text mentorship |

### 3.2 System Role & Access Boundaries
- **Role:** `Learner` (Primary and only user role in MVP; instructor, admin, and content-creator roles are out of scope).
- **Permissions:** Authenticate via Email/Password or Google OAuth; generate and view personal roadmaps; watch curated lessons; interact with AI tutors, quizzes, flashcards, study guides, and interview prep; schedule sessions; post in community chat; download completion certificates.
- **Access Boundaries:** Learners can only access and mutate their own roadmaps and learning progress (enforced via Supabase Row Level Security), while community chat messages are shared across authenticated learners.

---

## 4. Product Goals & Success Metrics

### 4.1 Product Goals
1. **Universal Curriculum Generation:** Convert any arbitrary topic or public course URL into an ordered, multi-module curriculum within one interactive session.
2. **Free-First Resource Curation:** Automatically map every topic to long-form (>3 minutes, non-Shorts) free YouTube tutorials, open-access books (Open Library / Internet Archive), and supplementary reading links.
3. **Hallucination-Free Interactive Support:** Constrain AI chat, voice mentorship, and study guides to the learner's active course/topic context.
4. **End-to-End Retention Loop:** Combine active recall (quizzes, flashcards), time management (schedules, streaks), peer interaction (community chat), and tangible milestones (PDF certificates).
5. **Free-Tier Infrastructure Viability:** Operate using free-tier cloud services and multi-provider LLM fallback chains.

### 4.2 Success Criteria & KPIs
| Metric | Target Criteria | Current MVP Status |
|---|---|---|
| **Topic-to-Roadmap Completion** | User generates a 4–6 module, 3–6 topics/module roadmap with attached videos in < 60s | Implemented (`/api/generate-roadmap`) |
| **Course URL Extraction** | User submits a course URL; scraper removes marketing fluff and fills prerequisite gaps (`bonus_content`) | Implemented (`/api/extract-course`) |
| **Distraction-Free Playback** | Split-screen player loads video alongside AI study tools without tab-switching | Implemented (`VideoPlayer.jsx`) |
| **Assessment & Active Recall** | 5-question MCQs, 8–12 flashcards, and 5–7 interview questions generated per topic | Implemented (`backend/server.js`) |
| **Schedule Export / Sync** | Learners convert roadmap into daily sessions and export `.ics` or sync Google Calendar | Implemented (`Schedule.jsx`) |
| **Adaptive Re-routing** | Quiz scores automatically trigger remedial topic insertion or roadmap reordering | Planned (Phase 4 / Post-MVP) |

---

## 5. Product Scope

### 5.1 In Scope (MVP & Current Build)
- Web application (desktop-first React SPA)
- Email/Password and Google OAuth authentication via Supabase
- 5-step guided onboarding flow (Learning Speed → Path Selection → Topic/URL & Language → Generation Progress → Dashboard)
- Topic-based AI syllabus generation and URL-based course scraping + auditing
- Automatic YouTube long-form video mapping (English/Hindi preference support)
- Editorial Dashboard with progress, streak, learning hours, and certificates
- Interactive Roadmap tree with free book recommendations (Open Library / Archive.org) and external search links
- Split-screen Video Player with 6 tabs: Study Guide, Content, AI Chat, Quiz, Flashcards, Interview Prep
- Floating Global AI Course Tutor drawer across all authenticated pages
- Multimodal Voice Tutor (Audio recording → Whisper STT → LLM → ElevenLabs TTS, plus WebSocket proxy for Gemini Live)
- Automated Study Schedule Builder with `.ics` download and Google Calendar API sync
- Real-time Community Chat board
- Client-side PDF Certificate of Completion generator

### 5.2 Out of Scope (Current MVP)
- Native iOS / Android mobile applications
- Paid content hosting, DRM-protected video scraping, or redistribution of paywalled video files
- Instructor, moderator, or enterprise admin dashboards
- Payment processing or subscription billing

---

## 6. Functional Requirements

### FR-01: Authentication & Session Management
- **Description:** Learners authenticate via Email/Password or Google OAuth backed by Supabase Auth.
- **User Flows:**
  - Sign Up (`/signup`) and Sign In (`/signin`) pages authenticate against Node Backend (`/auth/signup`, `/auth/login`, `/auth/oauth/:provider`) or Supabase client.
  - OAuth callback tokens returned in URL hash (`#access_token=...`) are captured by `OAuthHashHandler`, stored in `localStorage`, and stripped from browser history.
  - Protected onboarding and application routes redirect unauthenticated users to `/signin`.
- **Edge Cases:** Missing Supabase configuration (`isSupabaseConfigured`), expired/revoked OAuth tokens, invalid credentials.

### FR-02: Onboarding & Learning Speed Personalization
- **Description:** Capture learner velocity preference before curriculum generation.
- **User Interaction:** Step 1 (`/learning-speed`) presents three modes: *Accelerator Mode*, *Explorer Mode*, and *Community Mode*.
- **Current Gap / Requirement:** Currently, `LearningSpeed.jsx` manages selection in local component state without persisting or forwarding the speed parameter to `/api/generate-roadmap`. *Requirement:* Persist selected velocity in `generation_request` / user profile and parameterize module depth/pacing accordingly.

### FR-03: Dual-Path Curriculum Generation & Language Selection
- **Description:** Generate structured curricula from either a free-text topic or an external course/playlist URL, with video language preference (`English`, `Hindi`, or `Hindi and English`).
- **Path A — Learn from Scratch (`/topic-name`):**
  - Accepts any topic string or one-click trending chip (`Python`, `Machine Learning`, `UX Design`, `World History`, `Financial Literacy`).
  - Engine generates 4–6 progressive modules, 3–6 topics per module, detailed 3–4 paragraph descriptions, `youtube_search_query`, `bonus_content` flag, and a >=150-word lecture `transcription`.
- **Path B — Course URL Extractor (`/choose-path`):**
  - Accepts a course URL; normalizes scheme/path; scrapes content via headless browser (Crawl4AI) with HTTP fallback (`curl_cffi`).
  - AI auditor strips marketing/intro fluff, preserves core concepts (`bonus_content: false`), injects missing foundational bridge topics (`bonus_content: true`), and caps output to 5–8 modules (3–6 topics each).
- **Progress Feedback (`/generating-progress`):** Displays animated progress (0–92% incremental ticker, 100% upon Supabase persistence) and status messages, with error retry returning to `/choose-path`.
- **Current Gap:** `engine/main.py` receives `request.language` and passes it to YouTube video search (`enrich_roadmap_with_videos`), but does not yet pass `language` into `generate_syllabus()` for localized syllabus text.

### FR-04: Editorial Dashboard Hub
- **Description:** Central command center (`/dashboard`) summarizing active curriculum and engagement metrics.
- **Features:**
  - Displays personalized greeting, active course title, module/topic totals, completion percentage, learning hours (`learning_minutes / 60`), day streak, and certificates count.
  - Quick-launch cards for resuming the active lesson (`/video-player`), viewing the full roadmap (`/roadmap`), and downloading a PDF certificate once completed.

### FR-05: Interactive Roadmap Tree & Free Resource Enrichment
- **Description:** Hierarchical module-and-topic view (`/roadmap`) showing completion status and jumping directly to any lesson index via `setCurrentTopicIndex()`.
- **Enrichment:**
  - Dynamically queries the Open Library Search API (`openlibrary.org/search.json`) with keyword scoring to surface free readable/borrowable books (linking to `archive.org/details/<id>` or Open Library).
  - Generates direct topic-scoped search links for GeeksForGeeks, Medium, Wikipedia, Stack Overflow, and Reddit.

### FR-06: Split-Screen Learning Studio
- **Description:** Distraction-free lesson workspace (`/video-player`) split into a ~65% media/controls column and a ~35% interactive AI panel.
- **Left Column:**
  - Embedded YouTube player (`youtube.com/embed/<id>`) for the topic's curated video.
  - Navigation controls: `Previous`, `Mark Complete` (increments `completed_topics`, advances `current_topic_index`, adds +20 `learning_minutes`), `Next`, and `Download Certificate` on the final topic.
- **Right Column (6 Tabs):** `Study Guide`, `Content` (deep-dive description + external links), `AI Chat`, `Quiz`, `Flashcards`, and `Interview Prep`.

### FR-07: Context-Aware AI Neural Tutor (Scoped & Global)
- **Description:** Conversational text tutor available both inside the Video Player (`ChatBot.jsx`) and globally as a floating drawer (`GlobalChatBot.jsx`).
- **Guardrail Requirement:** System prompt strictly bounds answers to the active course/topic outline and refuses off-topic queries (e.g., unrelated history or cooking questions) with a deterministic refusal message.
- **Integration:** Study Guide suggested follow-up questions pre-fill and switch directly to the `AI Chat` tab.

### FR-08: Multimodal Voice Mentorship
- **Description:** Hands-free spoken tutor (`VoiceTutor.jsx`, launched from `Sidebar.jsx`) with real-time animated Lottie avatar and audio-reactive frequency glow.
- **Capabilities:**
  - Records learner microphone audio (`MediaRecorder`), submits audio + compact course context to `/api/voice-chat`, transcribes via Whisper (`whisper-large-v3-turbo`), generates a concise 2–3 sentence scoped answer, and streams ElevenLabs TTS audio (`audio/mpeg`) with `X-Transcript` and `X-AI-Response` headers.
  - Backend also exposes a `/live-proxy` WebSocket endpoint bridging browser audio streams directly to the Gemini Live API (`gemini-2.0-flash-exp`) while keeping API keys server-side.

### FR-09: Verification Assessments, Flashcards & Interview Prep
- **Topic Quiz (`QuizGenerator.jsx`):** Calls `/api/quiz/generate` to produce 5 progressive 4-option MCQs with immediate feedback and 1–2 sentence explanations.
- **Sidebar Practice Quiz (`/mcq` / `Mcq.jsx`):** Provides a quick structural recall check across active roadmap topics and modules.
- **Flashcards (`Flashcards.jsx`):** Calls `/api/flashcards/generate` for 8–12 difficulty-tagged (`easy`, `medium`, `hard`) flip cards with keyboard shortcuts (`Space`/`Enter` flip, `ArrowLeft`/`ArrowRight` navigate), shuffle, and `All` / `Still Learning` / `Known` deck filtering.
- **Study Guide (`StudyGuide.jsx`):** Calls `/api/study-guide/generate` using topic title + transcription to synthesize 4–6 key concepts, a 2–3 paragraph summary, and 3 clickable follow-up questions.
- **Interview Prep (`InterviewQuestions.jsx`):** Calls `/api/interview-questions/generate` for 5–7 technical interview questions & optimal answers; automatically includes relevant LeetCode problem links when the course matches DSA/Algorithms (`isDSA`).

### FR-10: Automated Study Schedule & Calendar Sync
- **Description:** Converts the active roadmap into a day-by-day study plan (`/schedule`).
- **Configuration:** Learner sets topics per day (`unitsPerDay`), preferred daily start time (`timeSlot`), and excluded days of the week (defaulting to weekends).
- **Exports:**
  - **`.ics` File Download:** Standards-compliant `VCALENDAR` / `VEVENT` export importable into Apple Calendar, Outlook, or Google Calendar.
  - **One-Click Google Calendar Sync:** Requests `https://www.googleapis.com/auth/calendar.events` scope via Supabase Google OAuth and creates primary calendar events directly.

### FR-11: Real-Time Community Discussion Board
- **Description:** Dedicated peer forum (`/community` / `CommunityChat.jsx`) persisted in Supabase `community_messages` so learners can ask questions and share insights, reducing cognitive isolation.
- **Planned Enhancement:** Upgrade from polling/on-send refresh to live Supabase Realtime subscriptions and per-roadmap chat rooms (`roadmap_id` scoping).

### FR-12: Certificate of Completion
- **Description:** Generates a downloadable A4 landscape PDF certificate (`certificateGenerator.js` via `jsPDF`) featuring the learner's name, completed course title, and completion date in the OpenLearning editorial palette.

### FR-13: Post-MVP Planned Requirements
1. **Adaptive Learning Engine:** Persist `quiz_attempts` scores and automatically insert prerequisite reinforcement topics or reorder modules when weak areas (<60% score) are detected.
2. **Multi-Roadmap Portfolio:** Allow learners to create, switch between, and archive multiple roadmaps rather than overwriting a single active `learning_progress` row.
3. **Quiz Gate for Topic Completion:** Optionally require passing the topic verification quiz before unlocking `Mark Complete`.
4. **Vector RAG over Video Transcripts:** Index real YouTube captions/transcripts in a vector database (e.g., `pgvector`, Pinecone) for timestamped semantic retrieval.

---

## 7. User Journey Map

```mermaid
flowchart LR
    A[Landing Page /] --> B[Sign Up / Sign In]
    B --> C[Step 1: Learning Speed]
    C --> D{Step 2: Choose Path}
    D -->|Topic| E[Step 3: Topic & Language]
    D -->|Course URL| F[Paste URL & Language]
    E --> G[Step 4: Generating Progress]
    F --> G
    G -->|Roadmap Persisted| H[Dashboard /dashboard]
    H --> I[Roadmap Tree /roadmap]
    H --> J[Study Schedule /schedule]
    H --> K[Community /community]
    I --> L[Video Player Studio /video-player]
    L --> M[Study Guide / AI Chat / Quiz / Flashcards / Interview Prep]
    L --> N[Voice Tutor Modal]
    L -->|Final Topic| O[PDF Certificate Download]
```

---

## 8. UI/UX & Design Requirements

- **Editorial Print Magazine Aesthetic (from [DESIGN.md](./memory-bank/final_docs/DESIGN.md) & `redesign.css`):**
  - Warm off-white/parchment canvas (`#F4F0E4` / `#FAF8F4` in app shell; `#F5F5F5` in editorial spec) with crisp `#FFFFFF` cards and 1px `#E5E1D6` hairlines.
  - Display typography using `Waldenburg` Light (300 weight, tight negative letter-spacing, serif fallback) paired with `Inter` (400/500 weight) for readable body copy.
  - Primary slate-blue (`#537D96`) and accent teal (`#44A194`) alongside soft pastel radial atmospheric orbs (mint `#a7e5d3`, peach `#f4c5a8`, lavender `#c8b8e0`, sky `#a8c8e8`, rose `#e8b8c4`).
- **Immersive Landing Page:** Interactive 3D Spline scene (`SplineSceneBasic.tsx`), marquee testimonials, timeline, and spotlight cards introducing the OS.
- **Perceived Performance:** Structural skeleton loaders (`Skeleton.jsx` and inline skeletons in `VideoPlayer.jsx`) prevent layout shift while fetching roadmaps or books.
- **Accessibility & Ergonomics:** High-contrast ink (`#1a1a1a`) on light surfaces, >=40–44px pill tap targets, keyboard navigation in Flashcards.

---

## 9. Non-Functional Requirements

| Category | Requirement | Implementation Target |
|---|---|---|
| **Performance** | Initial landing/dashboard shell renders < 3s on desktop broadband; topic generation completes reliably under HTTP timeouts | 60s client `AbortController` timeouts on AI endpoints; concurrent `asyncio.gather` YouTube enrichment |
| **Reliability & Resilience** | Graceful degradation if an LLM provider, web scraper, or YouTube library fails | 3-tier LLM fallback (`InsightsAI` → `Gemini` → `Groq`); scraper fallback (`Crawl4AI` → `curl_cffi`); YouTube HTML regex fallback |
| **Security & Privacy** | API keys never exposed in client bundle; per-user data isolation; strict CORS allowlist | Server-side keys in Node/Python `.env`; Supabase Auth JWT + RLS; regex/origin CORS checks |
| **Scalability** | Stateless horizontal scaling for web/API tiers | Frontend on static CDN (Vercel); stateless Express & FastAPI services (Render) |
| **Cost Efficiency** | 100% free-tier compatible for MVP/hackathon operation | Embedded YouTube playback, Open Library API, `youtube-search-python` (no paid YT quota burn) |

---

## 10. Constraints, Assumptions & Known Gaps

### Constraints & Assumptions
- Desktop-first layout (responsive mobile optimization across `Schedule.jsx` and `Roadmap.jsx` is ongoing).
- Single learner role; public educational content is assumed sufficient for topic mastery.
- Free-tier external APIs may impose rate limits or cold-start delays (mitigated via `/health` uptime checks and multi-provider fallbacks).

### Documented MVP Gaps (Observed in Current Codebase)
1. **Learning Speed Disconnect:** `LearningSpeed.jsx` does not currently save or pass the selected pace into the Python Engine prompt.
2. **Language Localization Scope:** Language preference modifies YouTube search queries (`youtube_service.py`) but not the generated syllabus language (`llm_service.py`).
3. **Quiz Persistence & Adaptation:** Quiz results from `QuizGenerator.jsx` and `Mcq.jsx` are ephemeral (component state only) and not yet persisted to a `quiz_attempts` table to drive adaptive roadmap updates.
4. **Community Chat Live Updates:** `CommunityChat.jsx` currently fetches messages on mount and after send rather than subscribing via Supabase Realtime WebSockets.
5. **Single Active Roadmap Progress:** `learning_progress` uses `onConflict: 'user_id'`, tracking progress for one active roadmap per user rather than per `(user_id, roadmap_id)`.
