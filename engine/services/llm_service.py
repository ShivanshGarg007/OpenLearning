import os
from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field
from typing import List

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

async def generate_syllabus(topic: str) -> dict:
    """
    Generate a structured roadmap for a topic so frontend pages can render
    real modules/topics without hardcoded placeholder content.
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

    chain = prompt | structured_llm
    result = await chain.ainvoke({"topic": topic})
    return result.model_dump()