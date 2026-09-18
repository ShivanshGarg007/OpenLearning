# AI Engineering Context: OpenLearning AI

## Project Purpose
OpenLearning AI is an AI-powered educational platform designed to automatically generate structured learning roadmaps, curate free educational content (like YouTube videos), and provide interactive learning tools (such as video-based AI chat and automated quizzes). The objective is to democratize education by allowing users to instantly generate a comprehensive curriculum for any topic or extract one from an existing course URL, augmented with free resources and an intelligent assistant.

## Architecture Overview
The system follows a microservices-inspired architecture spanning three main layers:
- **Frontend**: React application built with Vite and TypeScript. It handles user interfaces, roadmap visualization, and video playback.
- **Backend (Node.js/Express)**: Manages authentication (via Supabase), user sessions, and AI-powered interactions (chatting with video transcripts and generating quizzes via Google Gemini).
- **Engine (Python/FastAPI)**: Serves as the AI orchestration layer. It uses LangChain/LLMs to generate syllabi or extract roadmaps from URLs via web scraping, and it integrates with YouTube APIs to fetch relevant video content for each module.

## Folder Structure
- `/frontend/` - React frontend application. Contains `src/components`, `src/pages`, `src/lib`, etc.
- `/backend/` - Express server (`server.js`) handling auth and direct Gemini API interactions for quizzes/chat.
- `/engine/` - Python FastAPI server (`main.py`) containing the core AI logic, web extraction (`extractor.py`), LLM prompt orchestration (`llm_service.py`), and video fetching (`youtube_service.py`).

## Core Business Logic
1. **Roadmap Generation**: The user enters a topic in the UI. The request goes to the Python Engine (`/api/generate-roadmap`), which prompts the LLM to create a structured JSON syllabus.
2. **URL Extraction**: The user provides a paid course URL. The Engine scrapes the page (`/api/extract-course`), uses Gemini to structure it into a JSON roadmap, and then enriches it with free YouTube videos.
3. **Interactive Learning**: When watching a video, the user can ask questions or take a quiz. The Node backend uses Gemini to process the video transcript and answer strictly based on that transcript, preventing hallucinations.

## State Management
- Frontend uses React state/context for managing the roadmap data structure and current user session.
- Authentication state is managed by Supabase Auth (JWT tokens).

## APIs
- **Python Engine**: 
  - `POST /api/generate-roadmap`: Accepts topic and language, returns structured roadmap.
  - `POST /api/extract-course`: Accepts URL, scrapes, structures, and returns enriched roadmap.
- **Node Backend**:
  - `POST /auth/signup`, `POST /auth/login`, `GET /auth/oauth/:provider`: Supabase auth flows.
  - `POST /api/chat`: Context-aware chatbot based on transcriptions.
  - `POST /api/quiz/generate`: Automatic quiz generation based on transcriptions.

## Security
- **Authentication**: Delegated to Supabase.
- **AI Constraints**: System prompts force the LLM to only answer based on provided transcripts, ensuring academic integrity and reducing hallucination.

## Future Improvements
- Implementing vector databases (e.g., Pinecone/Weaviate) for semantic search over video content.
- User progress tracking and persistent database storage for generated roadmaps in Supabase PostgreSQL.
