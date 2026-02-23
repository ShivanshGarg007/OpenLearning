from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from services.llm_service import generate_syllabus

# Initialize FastAPI
app = FastAPI(
    title="CourseBridge AI Engine",
    description="FastAPI backend powering the LangChain orchestration",
    version="1.0.0"
)

# Define the expected request body using Pydantic
class TopicRequest(BaseModel):
    topic: str

@app.get("/")
def read_root():
    return {"status": "Engine is running smoothly."}

@app.post("/api/generate-roadmap")
async def create_roadmap(request: TopicRequest):
    try:
        # Call your LangChain service
        result = await generate_syllabus(request.topic)
        return {"success": True, "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))