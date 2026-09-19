# Progress Tracking

## Status: MVP Functional
Project has core roadmap generation and interactive learning working.

## Completed Milestones
- **Auth**: Google OAuth via Supabase integrated.
- **Generation**: Topic-based roadmap creation works with LLM + YouTube.
- **Extraction**: Syllabus scraping from URLs functional.
- **AI Chat**: Video-specific chat based on transcripts implemented.
- **Quizzes**: Automatic quiz generation from video content active.

## Current Focus
- Improving accuracy of URL syllabus extraction.
- Enhancing UI for mobile responsiveness.
- Implementing "Save Roadmap" persistence.

## Known Issues
- YouTube API quota limits (need caching).
- Some course URLs fail scraping due to dynamic rendering.
- AI chat latency on long transcripts.

## Upcoming Tasks
1. Implement Supabase PostgreSQL storage for user roadmaps.
2. Add "Mark as Complete" functionality for lessons.
3. Integrate progress analytics dashboard.
