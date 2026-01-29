## 1. Introduction

### Purpose of This Document
This document describes the technical design and architecture of the adaptive learning platform for implementation, evaluation, and future development.

### Scope of the Design
Covers frontend, backend, database, APIs, AI/LLM usage, system interactions, and architectural trade-offs.

---

## 2. System Overview

### High-Level System Description
A web-based platform that converts topics or paid course links into free, structured, and adaptive learning roadmaps using AI reasoning and publicly available content.

### Supported Platforms
- Desktop web browsers

### Core Design Principles
- Free-first content usage
- Personalization through adaptation
- Simplicity and clarity
- Hackathon-ready with production awareness

---

## 3. Architecture Overview

### Textual Architecture Description
Browser (Next.js) → API Routes / Server Actions → Supabase (Auth, PostgreSQL) → External Services (YouTube API, LLMs, Public Web)

### Component Interactions
- Frontend triggers API calls.
- Backend orchestrates AI reasoning, scraping, and persistence.
- Supabase manages authentication, data storage, and realtime features.

### Deployment Assumptions
- Vercel for frontend and serverless backend.
- Supabase managed cloud services.

---

## 4. Frontend Design

### Framework Choice
- **Next.js (App Router)** for SSR, server components, and server actions.

### Component Hierarchy
- Pages: Login, Dashboard, Roadmap, Lecture, Quiz, Analytics.
- Core Components: RoadmapGraph, TopicList, LectureViewer, QuizCard, Charts.

### State Management Strategy
- Global state: Auth state, active roadmap context.
- Local state: Forms, quiz answers, UI interactions.

### Data Fetching Approach
- Server Components and server actions for data loading.

### Routing Strategy
- File-based routing with dynamic segments.

### UI Constraints
- Black-dominant UI.
- White primary text.
- Neutral grays for secondary elements.
- Desktop-first layout.

### Loading, Empty, and Error States
- Explicit loading indicators.
- Clear empty states.
- Non-blocking error messages.

### Accessibility Considerations
- High contrast colors.
- Keyboard navigation.
- Clear focus states and labels.

---

## 5. Backend Design

### Backend Framework
- Next.js API routes and server actions.

### Service Responsibilities
- Input validation.
- AI orchestration.
- Web scraping orchestration.
- Roadmap and quiz persistence.
- Adaptation logic.

### API Design Approach
- REST-like JSON APIs.
- Stateless requests.

### Authentication and Authorization Flow
- Google OAuth via Supabase.
- JWT-based sessions.
- Row Level Security enforced at database level.

### Validation and Error Handling
- Input validation at API boundaries.
- Structured error responses.

### Background or Async Processing
- Curriculum normalization.
- Content discovery.
- Quiz generation.

---

## 6. Database Design

### Database Choice
- PostgreSQL via Supabase.

### Entities and Relationships
- User
- Roadmap
- Topic
- Lecture
- Transcript
- Quiz
- QuizAttempt
- ChatRoom
- ChatMessage

Relationships:
- User → Roadmap (1:N)
- Roadmap → Topic (1:N)
- Topic → Lecture (1:N)

### Indexing Strategy
- user_id
- roadmap_id
- lecture_id

### Data Lifecycle
- Raw scraped data is transient.
- Normalized curriculum and roadmaps are persisted.
- Quiz attempts retained for adaptation and analytics.

### User-Specific vs Shared Data
- User-specific: roadmaps, progress, quiz attempts.
- Shared: metadata for public learning resources.

---

## 7. API and External Services

### Internal APIs
- Authentication
- Curriculum processing
- Roadmap creation and updates
- Quiz generation and submission
- Analytics

### Third-Party Services
- YouTube Data API for video discovery.
- Web scraping for public articles and syllabi.
- Supabase services for auth and data.

### Authentication, Rate Limiting, and Error Strategy
- OAuth-based authentication.
- Per-user rate limits on AI and scraping.
- Graceful degradation on failures.

---

## 8. LLM / AI / ML Design

### LLM Usage
- Topic decomposition.
- Curriculum normalization.
- Quiz generation.
- Explanation generation.

### Prompting Strategy
- Context-bounded prompts.
- Structured outputs where required.

### Guardrails and Hallucination Prevention
- No ingestion or storage of paid content.
- Fallback to static behavior on AI failure.

### AI Logic Beyond LLMs
- Rule-based adaptation triggers.
- Heuristic-based content ranking.

### ML Usage and Future Roadmap
- No model training in MVP.
- Future scope includes recommendation models and learner clustering.

---

## 9. Data Flow and Request Lifecycle

### Example: Course Link Input
1. User submits course URL.
2. Backend validates and classifies the link.
3. Web scraping extracts syllabus structure.
4. AI normalizes the curriculum.
5. Content discovery runs.
6. Roadmap is generated and stored.
7. User learns and attempts quizzes.
8. Adaptation logic updates roadmap if needed.

### Validation, Security Checkpoints, and Error Propagation
- Auth validation on every request.
- RLS enforcement on database access.
- Errors propagated with structured responses.

---

## 10. Security Considerations

- OAuth token protection via HTTPS.
- Strict per-user data isolation.
- Rate limiting on sensitive endpoints.

---

## 11. Scalability and Performance

### Expected Load Assumptions
- Hackathon-scale usage (tens to hundreds of users).

### Scaling Strategy
- Serverless horizontal scaling.
- Async handling of heavy tasks.

### Performance Bottlenecks
- AI response latency.
- External API quotas.

---

## 12. Trade-offs and Design Decisions

### Key Decisions Made
- Next.js + Supabase for speed and integration.
- REST APIs over GraphQL.
- Hybrid content discovery (API + scraping).

### Alternatives Considered and Rejected
- Separate backend service.
- Paid AI or content APIs.

### Hackathon vs Production Compromises
- Simplified analytics.
- Limited caching and retry strategies.

---

## 13. Limitations and Future Enhancements

### Known Limitations
- Desktop-first only.
- AI quality dependent on input content.
- Limited scraping depth.

### Planned Future Improvements
- Mobile-optimized UI.
- Advanced analytics and insights.
- Collaborative learning features.
- Credential verification and certificates.
