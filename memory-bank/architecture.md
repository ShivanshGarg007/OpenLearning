# Architecture

## High-Level Diagram
`Browser <-> Node Backend <-> Supabase`
`Browser <-> Python Engine <-> YouTube API / LLM`

## Layers

### 1. Frontend (React)
- Interactive roadmap visualization.
- Video player with integrated AI chat.
- Quiz interface.

### 2. Node.js Backend
- Proxy for Supabase Auth.
- Context-aware AI Chat: Processes video transcripts + user questions via Gemini.
- Quiz Generation: Extracts key concepts from transcripts to create MCQ sets.

### 3. Python Engine
- `Roadmap Generator`: Uses LLMs to decompose a topic into modules and lessons.
- `Course Extractor`: Scrapes syllabus structure from external URLs.
- `Content Discovery`: Maps syllabus items to YouTube videos using search queries.

## Data Schema (Supabase)
- `users`: Profile and auth data.
- `roadmaps`: Generated curriculum structures.
- `topics/lessons`: Content details and video links.
- `progress`: User completion status and quiz scores.
