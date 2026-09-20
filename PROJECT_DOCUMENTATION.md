# OpenLearning AI - Master Project Documentation

## 1. Project Vision & Philosophy
**OpenLearning AI** is an intelligent educational platform built to democratize premium education for everyone. Our core belief is that the world's knowledge is already free on platforms like YouTube, but the *structure* to learn it is locked behind expensive paywalls. 

OpenLearning acts as an **Intelligent Aggregation Layer**. We separate the *structure* of education from the *hosting* of content. By leveraging AI, we generate university-grade syllabi (roadmaps) and map the internet's highest-quality, free video tutorials to each module, completely bypassing traditional paywalls.

## 2. The Problem Statement
The modern self-taught learner faces major hurdles:
1. **The Paywall Barrier (Capital Inefficiency):** Bootcamps charge thousands of dollars for curriculums built around content that already exists for free. Users pay for the roadmap, not the information.
2. **Information Entropy:** Without structure, self-learners fall into "tutorial hell"—spending hours searching for the right video rather than learning the material.
3. **Cognitive Isolation:** Free tutorials lack interactivity. When a learner gets stuck, there's no teacher to explain it or test their knowledge, leading to high drop-off rates.

## 3. The Solution & User Journey
OpenLearning bridges the gap between unstructured free content and expensive paid courses.

### Step 1: Syllabus Generation
Users can start their journey in two ways:
- **Learn from Scratch:** Input any topic (e.g., "Machine Learning", "Quantum Computing"). The AI architects a progressive, multi-module learning path tailored to the user's selected learning speed.
- **The Curriculum Scraper (URL Course Extraction):** A user pastes the URL of an expensive, gated course (like a $200 Udemy course or a $15,000 Bootcamp). Our web scraper extracts the proprietary syllabus, and the AI engine instantly maps that exact structure to free, high-quality YouTube videos.

### Step 2: The Learning Environment
Users enter a beautiful, distraction-free dashboard and video player.
- **Interactive Roadmap:** A visual tree of the entire journey.
- **Curated Video:** Embedded YouTube tutorials carefully selected by the AI engine.

### Step 3: AI Interaction & Verification
- **Context-Aware Neural Tutor:** The AI Chat isn't generic. It reads the hidden transcript of the specific video being watched. This eliminates hallucinations and allows the user to ask questions strictly based on the current context.
- **Real-Time Voice Mentorship:** Users can click a microphone icon and have a real-time, hands-free spoken conversation with their tutor, powered by the Gemini Live API via WebSockets.
- **Automated Verification Quizzes:** The platform generates a 5-question dynamic quiz based on the video's transcript. Users must pass the quiz to mark the topic as complete, ensuring true retention.

### Step 4: Time Management
- **Automated Schedule Builder:** Users input their available days and hours. The platform mathematically divides their roadmap into a personalized, week-by-week calendar, turning a massive 100-hour goal into an actionable daily routine.

## 4. Technical Architecture
The platform is split into three highly specialized microservices:

1. **Frontend Client (React + Vite + Tailwind)**
   - Delivers a futuristic, animated UI (using Spline, Framer Motion, and Aceternity UI components) alongside a clean, editorial learning dashboard.
   - Handles client-side routing, local caching (`learningStorage.ts`), and Supabase Auth.
2. **AI Engine (Python + FastAPI)**
   - The heavy-lifting backend for LLM orchestration.
   - Uses `crawl4ai` to asynchronously scrape paid course URLs.
   - Uses `google-genai` (Gemini 2.5 Flash) and strict Pydantic models to architect the learning data structures.
   - Handles YouTube scraping via `youtube-search-python` to bypass strict API quotas.
3. **Real-time Node Server (Node.js + Express + WebSockets)**
   - Handles custom chat functionality and dynamic quiz generation (`/api/chat`, `/api/quiz/generate`).
   - Acts as a WebSocket proxy (`/live-proxy`) that bridges the frontend client's audio streams with the Gemini Live API for the Voice Tutor feature.
4. **Database & Auth (Supabase)**
   - Manages secure user authentication (OAuth + Email/Password).
   - Serves as the PostgreSQL database for persisting user progress, generated roadmaps, and community chat logs.

## 5. Real World Impact
OpenLearning AI empowers self-taught developers, college students, and lifelong learners in emerging markets to access structured, high-quality education without financial burden. By proving that the value of education in the AI era is in *curation and support* rather than content hosting, OpenLearning fundamentally disrupts the traditional ed-tech business model.

---
*Generated for Team Aarambh - AWS AI for Bharat Hackathon*
