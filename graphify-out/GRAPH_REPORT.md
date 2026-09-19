# Graph Report - Team Aarambh  (2026-09-19)

## Corpus Check
- 68 files · ~181,603 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 4, .prisma 2, .pptx 1)

## Summary
- 538 nodes · 770 edges · 43 communities (37 shown, 6 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 3 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `aab83955`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- extractor.py
- cn
- App.tsx
- frontend/package.json
- learningStorage.ts
- requirement.md
- compilerOptions
- package.json
- server.js
- compilerOptions
- backend/package.json
- dependencies
- devDependencies
- engine/package.json
- dependencies
- AI Engineering Context: OpenLearning AI
- design.md
- 4. Frontend Design
- OpenLearning AI: Democratizing Education for Everyone
- The Problem & Solution: OpenLearning AI
- Architecture
- 5. Backend Design
- Implementation Plan
- Progress Tracking
- 6. Database Design
- 8. LLM / AI / ML Design
- OpenLearning Design Document
- Tech Stack
- devDependencies
- scripts
- backend/prisma.config.ts
- testPrisma.js
- 11. Scalability and Performance
- 12. Trade-offs and Design Decisions
- 3. Architecture Overview
- 7. API and External Services
- React + Vite
- 1. Introduction
- 9. Data Flow and Request Lifecycle
- rules/graphify.md
- workflows/graphify.md
- vite-env.d.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 31 edges
2. `react` - 28 edges
3. `compilerOptions` - 19 edges
4. `react-router-dom` - 14 edges
5. `compilerOptions` - 14 edges
6. `getRoadmap()` - 12 edges
7. `getCurrentTopic()` - 11 edges
8. `AI Engineering Context: OpenLearning AI` - 9 edges
9. `4. Frontend Design` - 9 edges
10. `5. Functional Requirements` - 9 edges

## Surprising Connections (you probably didn't know these)
- `AvatarFallback` --calls--> `cn()`  [EXTRACTED]
  frontend/src/components/ui/avatar.tsx → frontend/src/lib/utils.ts
- `CardHeader` --calls--> `cn()`  [EXTRACTED]
  frontend/src/components/ui/card.tsx → frontend/src/lib/utils.ts
- `CardTitle` --calls--> `cn()`  [EXTRACTED]
  frontend/src/components/ui/card.tsx → frontend/src/lib/utils.ts
- `CardDescription` --calls--> `cn()`  [EXTRACTED]
  frontend/src/components/ui/card.tsx → frontend/src/lib/utils.ts
- `CardContent` --calls--> `cn()`  [EXTRACTED]
  frontend/src/components/ui/card.tsx → frontend/src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (43 total, 6 thin omitted)

### Community 0 - "extractor.py"
Cohesion: 0.05
Nodes (53): asyncio, bs4, crawl4ai, dotenv, create_roadmap(), extract_course(), BaseModel, TopicRequest (+45 more)

### Community 1 - "cn"
Cohesion: 0.08
Nodes (36): SplineSceneBasic(), Avatar, AvatarFallback, AvatarImage, Button, ButtonProps, Card, CardContent (+28 more)

### Community 2 - "App.tsx"
Cohesion: 0.09
Nodes (30): App(), MainLayout(), OLButton, sizes, variants, OLInput, getUserProfile(), navItems (+22 more)

### Community 3 - "frontend/package.json"
Cohesion: 0.06
Nodes (33): @supabase/supabase-js, name, private, scripts, build, dev, lint, preview (+25 more)

### Community 4 - "learningStorage.ts"
Cohesion: 0.16
Nodes (24): ChatBot(), QuizGenerator(), flattenTopics(), getCurrentTopic(), getProgress(), getRoadmap(), getUserId(), markCurrentTopicComplete() (+16 more)

### Community 5 - "requirement.md"
Cohesion: 0.08
Nodes (24): 2. Problem Statement, 3. Goals and Success Criteria, 4. User Personas and Roles, 5. Functional Requirements, 6. Non-Functional Requirements, 7. Constraints, 8. Assumptions and Dependencies, A. Authentication Module (+16 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (20): compilerOptions, allowImportingTsExtensions, allowJs, baseUrl, isolatedModules, jsx, lib, module (+12 more)

### Community 7 - "package.json"
Cohesion: 0.12
Nodes (16): author, dependencies, concurrently, description, devDependencies, prisma, prisma, keywords (+8 more)

### Community 8 - "server.js"
Cohesion: 0.12
Nodes (15): app, axios, bodyParser, cors, { createClient }, express, genAI, { GoogleGenerativeAI } (+7 more)

### Community 9 - "compilerOptions"
Cohesion: 0.12
Nodes (15): compilerOptions, allowImportingTsExtensions, isolatedModules, lib, module, moduleDetection, moduleResolution, noEmit (+7 more)

### Community 10 - "backend/package.json"
Cohesion: 0.13
Nodes (14): author, description, prisma, @supabase/supabase-js, keywords, license, main, name (+6 more)

### Community 11 - "dependencies"
Cohesion: 0.14
Nodes (14): dependencies, class-variance-authority, clsx, framer-motion, lucide-react, motion, @radix-ui/react-avatar, react (+6 more)

### Community 12 - "devDependencies"
Cohesion: 0.14
Nodes (14): devDependencies, eslint, @eslint/js, eslint-plugin-react-hooks, eslint-plugin-react-refresh, globals, tailwindcss, @tailwindcss/vite (+6 more)

### Community 13 - "engine/package.json"
Cohesion: 0.17
Nodes (11): author, description, keywords, license, main, name, scripts, dev (+3 more)

### Community 14 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, axios, body-parser, cors, dotenv, express, @google/generative-ai, nodemon (+2 more)

### Community 15 - "AI Engineering Context: OpenLearning AI"
Cohesion: 0.20
Nodes (9): AI Engineering Context: OpenLearning AI, APIs, Architecture Overview, Core Business Logic, Folder Structure, Future Improvements, Project Purpose, Security (+1 more)

### Community 16 - "design.md"
Cohesion: 0.22
Nodes (8): 10. Security Considerations, 13. Limitations and Future Enhancements, 2. System Overview, Core Design Principles, High-Level System Description, Known Limitations, Planned Future Improvements, Supported Platforms

### Community 17 - "4. Frontend Design"
Cohesion: 0.22
Nodes (9): 4. Frontend Design, Accessibility Considerations, Component Hierarchy, Data Fetching Approach, Framework Choice, Loading, Empty, and Error States, Routing Strategy, State Management Strategy (+1 more)

### Community 18 - "OpenLearning AI: Democratizing Education for Everyone"
Cohesion: 0.22
Nodes (8): Key Features, OpenLearning AI: Democratizing Education for Everyone, Problem Statement, Project Introduction, Real World Impact, Solution, Tech Stack, Vision

### Community 19 - "The Problem & Solution: OpenLearning AI"
Cohesion: 0.22
Nodes (8): Core Features and Their Purpose, Future Enhancements, Technical Approach, The Problem, The Problem & Solution: OpenLearning AI, The Solution, User Journey, Why This Project Was Built

### Community 20 - "Architecture"
Cohesion: 0.25
Nodes (7): 1. Frontend (React), 2. Node.js Backend, 3. Python Engine, Architecture, Data Schema (Supabase), High-Level Diagram, Layers

### Community 21 - "5. Backend Design"
Cohesion: 0.29
Nodes (7): 5. Backend Design, API Design Approach, Authentication and Authorization Flow, Backend Framework, Background or Async Processing, Service Responsibilities, Validation and Error Handling

### Community 22 - "Implementation Plan"
Cohesion: 0.29
Nodes (6): Implementation Plan, Phase 1: Core Setup (Done), Phase 2: Roadmap Generation (Done), Phase 3: Interactive Features (Done), Phase 4: Refinement & Advanced Features (In Progress), Phase 5: Deployment

### Community 23 - "Progress Tracking"
Cohesion: 0.29
Nodes (6): Completed Milestones, Current Focus, Known Issues, Progress Tracking, Status: MVP Functional, Upcoming Tasks

### Community 24 - "6. Database Design"
Cohesion: 0.33
Nodes (6): 6. Database Design, Data Lifecycle, Database Choice, Entities and Relationships, Indexing Strategy, User-Specific vs Shared Data

### Community 25 - "8. LLM / AI / ML Design"
Cohesion: 0.33
Nodes (6): 8. LLM / AI / ML Design, AI Logic Beyond LLMs, Guardrails and Hallucination Prevention, LLM Usage, ML Usage and Future Roadmap, Prompting Strategy

### Community 26 - "OpenLearning Design Document"
Cohesion: 0.33
Nodes (5): Architecture, Core Workflows, Design Principles, OpenLearning Design Document, System Overview

### Community 27 - "Tech Stack"
Cohesion: 0.33
Nodes (5): AI Engine (Orchestration), Backend (Interactive & Auth), Frontend, Infrastructure, Tech Stack

### Community 28 - "devDependencies"
Cohesion: 0.50
Nodes (4): devDependencies, jest, prisma, supertest

### Community 29 - "scripts"
Cohesion: 0.50
Nodes (4): scripts, dev, start, test

### Community 32 - "11. Scalability and Performance"
Cohesion: 0.50
Nodes (4): 11. Scalability and Performance, Expected Load Assumptions, Performance Bottlenecks, Scaling Strategy

### Community 33 - "12. Trade-offs and Design Decisions"
Cohesion: 0.50
Nodes (4): 12. Trade-offs and Design Decisions, Alternatives Considered and Rejected, Hackathon vs Production Compromises, Key Decisions Made

### Community 34 - "3. Architecture Overview"
Cohesion: 0.50
Nodes (4): 3. Architecture Overview, Component Interactions, Deployment Assumptions, Textual Architecture Description

### Community 35 - "7. API and External Services"
Cohesion: 0.50
Nodes (4): 7. API and External Services, Authentication, Rate Limiting, and Error Strategy, Internal APIs, Third-Party Services

### Community 36 - "React + Vite"
Cohesion: 0.50
Nodes (3): Expanding the ESLint configuration, React Compiler, React + Vite

### Community 37 - "1. Introduction"
Cohesion: 0.67
Nodes (3): 1. Introduction, Purpose of This Document, Scope of the Design

### Community 38 - "9. Data Flow and Request Lifecycle"
Cohesion: 0.67
Nodes (3): 9. Data Flow and Request Lifecycle, Example: Course Link Input, Validation, Security Checkpoints, and Error Propagation

## Knowledge Gaps
- **269 isolated node(s):** `name`, `version`, `main`, `test`, `dev` (+264 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 316 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `App.tsx` to `cn`, `frontend/package.json`, `learningStorage.ts`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **Why does `react-router-dom` connect `App.tsx` to `cn`, `frontend/package.json`, `learningStorage.ts`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Why does `dependencies` connect `dependencies` to `frontend/package.json`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **What connects `name`, `version`, `main` to the rest of the system?**
  _269 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `extractor.py` be split into smaller, more focused modules?**
  _Cohesion score 0.0544464609800363 - nodes in this community are weakly interconnected._
- **Should `cn` be split into smaller, more focused modules?**
  _Cohesion score 0.07910014513788098 - nodes in this community are weakly interconnected._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08776595744680851 - nodes in this community are weakly interconnected._