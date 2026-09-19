d## 1. Introduction

### Purpose of the Document
This document defines the complete functional and non-functional requirements for an AI-powered adaptive learning platform developed as part of a hackathon project and intended for future extensibility.

### Intended Audience
- Hackathon judges and technical reviewers
- Software engineers and system architects
- Future contributors and maintainers

### Scope
The document covers user-facing features, system behavior, constraints, assumptions, and dependencies required to design, implement, and evaluate the platform.

### Out-of-Scope Items
- Native mobile applications
- Paid APIs or proprietary services
- Instructor, admin, or content-creator roles
- Hosting or redistribution of paid course content

---

## 2. Problem Statement

High-quality technical education is often locked behind expensive paid courses, limiting accessibility for students and self-learners. While free educational resources exist across platforms such as YouTube, blogs, and documentation sites, they are fragmented, unstructured, and overwhelming. Learners struggle to determine what to learn next, how deeply to learn, and how to assess their progress.

This problem is significant in real-world scenarios because it leads to inefficient learning, wasted time, financial barriers, and skill gaps—especially for learners without access to formal education or paid platforms.

---

## 3. Goals and Success Criteria

### Goals
- Convert any topic or paid course/playlist link into a structured learning roadmap.
- Use only publicly available free learning resources.
- Continuously adapt the learning roadmap based on learner performance.
- Provide a guided, distraction-free learning experience.

### Success Criteria
- Users can successfully generate a roadmap from a topic or course link.
- Roadmaps contain ordered topics with curated free resources.
- Quiz performance triggers automatic roadmap adaptation.
- The system operates entirely using free-tier tools and services.

---

## 4. User Personas and Roles

### Learner (Primary and Only Role)
- Permissions:
  - Authenticate via Google OAuth
  - Create and view learning roadmaps
  - Consume learning content
  - Attempt quizzes
  - View progress and analytics
- Access Boundaries:
  - Can access only their own data and roadmaps

---

## 5. Functional Requirements

### A. Authentication Module
- **Description:** Authenticate users using Google OAuth.
- **User Interaction:** Login and logout.
- **Expected Behavior:** Create an authenticated session and user record.
- **Edge Cases:** OAuth failure, expired or revoked tokens.

---

### B. Learning Input Module
- **Description:** Accept learning intent via topic search or course/playlist URL.
- **User Interaction:** Enter text or paste a link.
- **Expected Behavior:** Validate input and initiate curriculum processing.
- **Edge Cases:** Invalid URLs, unsupported platforms, empty input.

---

### C. Curriculum Processing Module
- **Description:** Understand what needs to be learned.
- **User Interaction:** Automatic after input submission.
- **Expected Behavior:**
  - Topic input: AI decomposes topic into structured subtopics.
  - Course link: Web scraping extracts syllabus and topic order.
- **Edge Cases:** Incomplete syllabus, noisy scraped data.

---

### D. Content Discovery Module
- **Description:** Discover high-quality free learning resources.
- **User Interaction:** Background process.
- **Expected Behavior:**
  - Fetch videos via YouTube Data API.
  - Fetch articles and documentation via web scraping.
- **Edge Cases:** API quota exhaustion, scraping failures.

---

### E. Roadmap Generation Module
- **Description:** Generate an ordered learning roadmap.
- **User Interaction:** View roadmap.
- **Expected Behavior:** Persist roadmap linked to the user.
- **Edge Cases:** Insufficient or low-quality resources.

---

### F. Learning and Assessment Module
- **Description:** Enable learning and evaluate understanding.
- **User Interaction:** Consume content and attempt quizzes.
- **Expected Behavior:** Generate quizzes based on learning material.
- **Edge Cases:** Missing transcripts or insufficient content.

---

### G. Adaptive Learning Module
- **Description:** Adapt roadmap based on learner performance.
- **User Interaction:** Automatic.
- **Expected Behavior:** Reorder topics or add reinforcement when weak areas are detected.
- **Edge Cases:** Insufficient quiz data to trigger adaptation.

---

### H. Analytics Module
- **Description:** Track and display learning progress.
- **User Interaction:** View analytics dashboard.
- **Expected Behavior:** Show progress, completion status, and weak areas.
- **Edge Cases:** New users with no activity data.

---

## 6. Non-Functional Requirements

- **Performance:** Initial page load under 3 seconds on desktop.
- **Scalability:** Stateless frontend and horizontally scalable backend.
- **Security:** OAuth authentication, HTTPS, row-level security.
- **Reliability:** Graceful degradation on AI or external API failure.
- **Usability:** Minimal, distraction-free UI with clear navigation.
- **Accessibility:** High contrast UI, keyboard navigation support.

---

## 7. Constraints

- Hackathon time limitations.
- Use of free-tier tools and services only.
- Web-based MVP (desktop-first).

---

## 8. Assumptions and Dependencies

### Assumptions
- Single user role (learner).
- Desktop-first usage.
- Public free content is sufficient for learning.

### External Dependencies
- Supabase (authentication, PostgreSQL database).
- YouTube Data API.
- Free or open-source LLMs.
- Web scraping libraries for public content.
