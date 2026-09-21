import os
import json
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field
from typing import List
from openai import AsyncOpenAI

# Load environment variables from .env file
load_dotenv()

# Initialize the LLM professionally
llm = ChatGoogleGenerativeAI(
    model="gemini-3.6-flash",
    temperature=0.4,
    max_retries=2
)


class Topic(BaseModel):
    title: str = Field(description="The title of the lesson topic")
    description: str = Field(description="A detailed 3-5 sentence explanation of what the learner will study, the key concepts, and why it matters")
    youtube_search_query: str = Field(description="High-quality YouTube search query for this topic, specifically aiming for long-form tutorials, not Shorts")
    bonus_content: bool = Field(description="True if this topic was added by AI to fill a learning gap")
    transcription: str = Field(description="A detailed transcription or comprehensive summary of what will be covered in the video for this topic")


class Module(BaseModel):
    module_title: str = Field(description="The module title")
    topics: List[Topic] = Field(description="Topics inside this module")


class CourseRoadmap(BaseModel):
    course_title: str = Field(description="The overall learning path title")
    estimated_difficulty: str = Field(description="Beginner, Intermediate, or Advanced")
    modules: List[Module] = Field(description="Ordered modules")


structured_llm = llm.with_structured_output(CourseRoadmap)

_SYLLABUS_SYSTEM = """You are an elite curriculum architect.
Return a practical, industry-focused roadmap as JSON matching this schema exactly:
{"course_title":"...","estimated_difficulty":"Beginner|Intermediate|Advanced","modules":[{"module_title":"...","topics":[{"title":"...","description":"...","youtube_search_query":"...","bonus_content":false,"transcription":"..."}]}]}
Rules:
1) Output 4-6 modules, each with 3-6 topics.
2) Topic descriptions: 3-4 paragraphs, in-depth.
3) bonus_content=true only for AI-added bridge topics.
4) youtube_search_query optimized for long-form tutorials.
5) transcription: minimum 150 words per topic.
6) Return ONLY valid JSON, no markdown fences."""

async def _groq_generate_syllabus(topic: str) -> dict:
    """Fallback: call Groq with two key attempts."""
    keys = [k for k in [os.getenv("GROQ_API_KEY"), os.getenv("GROQ_API_KEY1")] if k]
    last_err = None
    for key in keys:
        try:
            client = AsyncOpenAI(api_key=key, base_url="https://api.groq.com/openai/v1")
            resp = await client.chat.completions.create(
                model="openai/gpt-oss-120b",
                messages=[
                    {"role": "system", "content": _SYLLABUS_SYSTEM},
                    {"role": "user", "content": f"Create a complete learning roadmap for: {topic}"},
                ],
                temperature=0.4,
                response_format={"type": "json_object"},
            )
            data = json.loads(resp.choices[0].message.content)
            return CourseRoadmap(**data).model_dump()
        except Exception as e:
            last_err = e
            print(f"[llm_service] Groq key failed: {e}")
    print(f"[llm_service] All Groq keys failed. Trying InsightsAI fallback...")
    return await _insightsai_generate_syllabus(topic)

async def _insightsai_generate_syllabus(topic: str) -> dict:
    import httpx
    url = "https://insights-ai.info/api/apps/6960af55d740f6d891a60e24/integration-endpoints/Core/InvokeLLM"
    headers = {"Content-Type": "application/json", "x-app-id": "6960af55d740f6d891a60e24"}
    
    full_prompt = (
        _SYLLABUS_SYSTEM + 
        f"\n\nCreate a complete learning roadmap for: {topic}\n\n"
        "IMPORTANT: Return ONLY valid JSON matching the schema. Do not include markdown formatting or extra text."
    )
    
    async with httpx.AsyncClient() as client:
        resp = await client.post(url, json={"prompt": full_prompt, "model": "gemini_3_8_flash"}, headers=headers, timeout=60.0)
        resp.raise_for_status()
        # The API returns a JSON string, so we might need to parse it twice if it's stringified
        try:
            content = resp.json()
            if isinstance(content, str):
                data = json.loads(content)
            else:
                data = content
            return CourseRoadmap(**data).model_dump()
        except Exception as e:
            raise RuntimeError(f"InsightsAI failed to return valid JSON: {e}")

async def generate_syllabus(topic: str) -> dict:
    """
    Generate a structured roadmap for a topic so frontend pages can render
    real modules/topics without hardcoded placeholder content.
    Falls back to Groq if Gemini fails.
    """
    prompt = ChatPromptTemplate.from_messages([
        (
            "system",
            """You are an elite curriculum architect.
Return a practical, industry-focused roadmap in strict structured format.
Rules:
1) Output 4-6 modules.
2) Each module should contain 3-6 topics.
3) Topic descriptions must be extremely in-depth, detailed, and comprehensive (at least 3-4 paragraphs explaining the theoretical concepts, practical applications, and why it is important), not vague summaries.
4) Set bonus_content=true only for AI-added bridge topics.
5) Every topic must include a youtube_search_query optimized for free tutorials.
6) Keep module ordering progressive from fundamentals to advanced practice.
7) For EVERY topic, write a rich, detailed transcription field (minimum 150 words) — this is a thorough lecture-style summary of the core concepts, key terms, and what a learner will understand after studying this topic. Never leave transcription empty.""",
        ),
        ("human", "Create a complete learning roadmap for: {topic}"),
    ])

    try:
        return await _insightsai_generate_syllabus(topic)
    except Exception as insights_e:
        print(f"[llm_service] InsightsAI failed: {insights_e}. Falling back to Gemini...")
        try:
            chain = prompt | structured_llm
            result = await chain.ainvoke({"topic": topic})
            return result.model_dump()
        except Exception as gemini_e:
            print(f"[llm_service] Gemini failed: {gemini_e}. Falling back to Groq...")
            return await _groq_generate_syllabus(topic)