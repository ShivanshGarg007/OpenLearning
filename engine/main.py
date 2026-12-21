import sys
import os
import asyncio
from concurrent.futures import ThreadPoolExecutor

if sys.stdout and hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if sys.stderr and hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from pydantic import BaseModel
from services.llm_service import generate_syllabus
from services.extractor import extract_roadmap_from_url
from services.youtube_service import enrich_roadmap_with_videos # NEW IMPORT

app = FastAPI(
    title="OpenLearning AI Engine",
    description="FastAPI backend powering the LangChain orchestration",
    version="1.0.0"
)

FRONTEND_ORIGINS = [
    o.strip() for o in os.environ.get(
        "FRONTEND_ORIGINS",
        "http://localhost:5173,http://localhost:3000"
    ).split(",") if o.strip()
]

app.add_middleware(GZipMiddleware, minimum_size=1000)  # roadmap JSON payloads are sizable
app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def _raise_thread_pool_limit():
    # Default pool caps at ~5-6 threads on Render's small instances, serializing
    # the 15-40 per-topic YouTube lookups fired concurrently per roadmap request.
    # Keep this low on free-tier (512MB) instances: 32 concurrent scrape/parse
    # threads was spiking RSS past the memory limit and triggering OOM restarts.
    max_workers = int(os.environ.get("THREAD_POOL_WORKERS", "8"))
    asyncio.get_running_loop().set_default_executor(ThreadPoolExecutor(max_workers=max_workers))

@app.get("/health")
async def health_check():
    from datetime import datetime
    return {"status": "ok", "service": "engine", "timestamp": datetime.utcnow().isoformat() + "Z"}

class TopicRequest(BaseModel):
    topic: str
    language: str | None = None

@app.post("/api/generate-roadmap")
async def create_roadmap(request: TopicRequest):
    try:
        if not request.topic or not request.topic.strip():
            raise HTTPException(status_code=400, detail="Topic is required.")
        extracted_data = await generate_syllabus(request.topic) # update this to support language
        enriched_data = await enrich_roadmap_with_videos(extracted_data, request.language)
        return {"success": True, "data": enriched_data}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate roadmap: {e}")

class UrlRequest(BaseModel):
    url: str
    language: str | None = None

@app.post("/api/extract-course")
async def extract_course(request: UrlRequest):
    try:
        if not request.url or not request.url.strip():
            raise HTTPException(status_code=400, detail="URL is required.")
        # 1. Scrape the site and force Gemini to build the JSON roadmap
        extracted_data = await extract_roadmap_from_url(request.url)
        
        # 2. Pass that JSON to YouTube to attach the free video links
        enriched_data = await enrich_roadmap_with_videos(extracted_data, request.language)
        
        # 3. Return the final, fully-featured curriculum!
        return {"success": True, "data": enriched_data}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to extract course content: {e}")