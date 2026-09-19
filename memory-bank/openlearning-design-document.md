# OpenLearning Design Document

## System Overview
OpenLearning AI is an AI-powered educational platform that generates structured learning roadmaps from topics or course URLs, curating free content (YouTube) and providing interactive AI tools.

## Architecture
- **Frontend**: React, Vite, TypeScript, TailwindCSS.
- **Backend (Node.js)**: Express server for Auth (Supabase) and interactive AI (Gemini).
- **Engine (Python)**: FastAPI for roadmap generation, scraping, and YouTube integration.

## Core Workflows
1. **Topic to Roadmap**: User enters topic -> Engine uses LLM to build syllabus -> Engine fetches YouTube videos -> Frontend displays roadmap.
2. **URL to Roadmap**: User enters course URL -> Engine scrapes syllabus -> LLM structures it -> Engine finds matching free videos.
3. **Interactive Learning**: User watches video -> AI Assistant (Node backend) answers questions using video transcript -> Quiz generator creates assessments.

## Design Principles
- Free-first: Prioritize public educational resources.
- Structure-driven: Focus on university-grade syllabi.
- Context-aware: AI interactions restricted to source material to prevent hallucinations.
