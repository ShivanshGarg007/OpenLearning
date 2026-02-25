from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from services.llm_service import generate_syllabus
from services.extractor import extract_roadmap_from_url

app = FastAPI(
    title="OpenLearning AI Engine",
    description="FastAPI backend powering the LangChain orchestration",
    version="1.0.0"
)

# Existing basic endpoint
class TopicRequest(BaseModel):
    topic: str

@app.post("/api/generate-roadmap")
async def create_roadmap(request: TopicRequest):
    try:
        result = await generate_syllabus(request.topic)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ==========================================
# Web Scraper Endpoint
# ==========================================
class UrlRequest(BaseModel):
    url: str

@app.post("/api/extract-course")
async def extract_course(request: UrlRequest):
    try:
        extracted_data = await extract_roadmap_from_url(request.url)
        return {"success": True, "data": extracted_data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))