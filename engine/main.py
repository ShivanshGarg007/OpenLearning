from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from services.llm_service import generate_syllabus
from services.extractor import extract_roadmap_from_url
from services.youtube_service import enrich_roadmap_with_videos # NEW IMPORT

app = FastAPI(
    title="OpenLearning AI Engine",
    description="FastAPI backend powering the LangChain orchestration",
    version="1.0.0"
)

class TopicRequest(BaseModel):
    topic: str

@app.post("/api/generate-roadmap")
async def create_roadmap(request: TopicRequest):
    try:
        result = await generate_syllabus(request.topic)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class UrlRequest(BaseModel):
    url: str

@app.post("/api/extract-course")
async def extract_course(request: UrlRequest):
    try:
        # 1. Scrape the site and force Gemini to build the JSON roadmap
        extracted_data = await extract_roadmap_from_url(request.url)
        
        # 2. Pass that JSON to YouTube to attach the free video links
        enriched_data = await enrich_roadmap_with_videos(extracted_data)
        
        # 3. Return the final, fully-featured curriculum!
        return {"success": True, "data": enriched_data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))