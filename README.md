# OpenLearning AI 🚀

> Democratizing education by transforming any topic or paid course into a structured, free, and interactive learning curriculum.

![OpenLearning OS](https://img.shields.io/badge/Status-Active-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

## Overview
**OpenLearning AI** bridges the gap between unstructured free content and expensive paid courses. It acts as an **Intelligent Aggregation Layer**: you give it a topic or a link to an expensive bootcamp, and the AI engine generates a complete, structured syllabus. It automatically maps the best free YouTube videos to each module, attaches a context-aware AI tutor, and generates quizzes to verify your comprehension.

## ✨ Key Features

- 🚀 **Instant Curriculum Generation**: Enter any topic to generate a personalized, structured learning roadmap.
- 🔗 **Course Extractor**: Paste a link to an expensive paid course. The AI scrapes the syllabus and recreates it using free video equivalents.
- 🧠 **Context-Aware Neural Tutor**: An AI assistant that knows exactly what video you are watching. It answers questions strictly based on the video's transcript, eliminating hallucinations.
- 🎙️ **Real-Time Voice Mentorship**: Click a microphone to have a hands-free, real-time spoken conversation with the AI tutor (powered by Gemini Live).
- 📝 **Automated Verification Quizzes**: Instantly generate 5-question quizzes to test your knowledge before moving forward.
- 📅 **Study Schedule Builder**: Automatically distribute your roadmap across a personalized weekly calendar.

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite, TypeScript, TailwindCSS, Framer Motion, Spline.
- **Node Backend (Interactive & Auth)**: Node.js, Express, WebSockets (for Voice Tutor proxy), Supabase.
- **Python Engine (AI Orchestration)**: Python, FastAPI, Crawl4AI (web scraping), Gemini 2.5 Flash, Pydantic.
- **Database**: Supabase (PostgreSQL + Auth).

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Python (3.10+)
- Supabase Account
- Google Gemini API Key

### 1. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 2. Node Backend Setup
```bash
cd backend
npm install
node server.js
```
*(Ensure `.env` is configured with your Supabase and Gemini keys).*

### 3. Python Engine Setup
```bash
cd engine
pip install -r requirements.txt
python main.py
```

## 📚 Documentation
For a deep dive into the architecture, product vision, and technical workflows, please see the [PROJECT_DOCUMENTATION.md](./memory-bank/final_docs/PROJECT_DOCUMENTATION.md).

## 🤝 Contributing
Built for the AWS AI for Bharat Hackathon by Team Aarambh. Pull requests and community contributions are welcome!
