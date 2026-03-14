import sys
import asyncio
from pydantic import BaseModel, Field
from typing import List
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig, CacheMode

load_dotenv()

# ==========================================
# 1. The Enriched JSON Schema (Updated!)
# ==========================================
class Topic(BaseModel):
    title: str = Field(description="The exact title of the lesson or topic")
    description: str = Field(description="A brief 1-2 sentence summary of what the user will learn.")
    youtube_search_query: str = Field(description="A highly optimized search query to find the best free tutorial video for this specific topic on YouTube.")
    # 👇 NEW FIELD ADDED HERE
    bonus_content: bool = Field(description="Set to False if this topic was in the scraped text. Set to True ONLY if you generated this topic yourself to fill a learning gap.")

class Module(BaseModel):
    module_title: str = Field(description="The title of the section, week, or module")
    topics: List[Topic] = Field(description="The list of topics covered in this module")

class CourseRoadmap(BaseModel):
    course_title: str = Field(description="The overall title of the course")
    estimated_difficulty: str = Field(description="Beginner, Intermediate, or Advanced")
    modules: List[Module] = Field(description="The sequential modules of the course")

# ==========================================
# 2. Initialize the LLM
# ==========================================
# We use Gemini 1.5 Flash (or 2.5 if you have access) for fast, structured output.
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.2, # Slightly increased to allow creativity for generating missing topics
    max_retries=2
)
structured_llm = llm.with_structured_output(CourseRoadmap)

# ==========================================
# 3. Thread-Isolated Extraction Logic
# ==========================================
def run_crawler_in_thread(url: str) -> str:
    """Runs Crawl4AI in a completely isolated thread, safe from Uvicorn's event loop."""
    if sys.platform == "win32":
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    
    async def _crawl():
        browser_config = BrowserConfig(headless=True)
        run_config = CrawlerRunConfig(cache_mode=CacheMode.BYPASS)
        
        async with AsyncWebCrawler(config=browser_config) as crawler:
            result = await crawler.arun(url=url, config=run_config)
            if result.success:
                return result.markdown
            else:
                raise Exception(f"Failed to crawl website: {result.error_message}")

    try:
        return loop.run_until_complete(_crawl())
    finally:
        loop.close()

async def extract_roadmap_from_url(url: str):
    """Passes the isolated crawler to FastAPI and uses Gemini to extract the syllabus."""
    
    print(f"\n🚀 Launching isolated headless browser to scrape: {url}...")
    page_content = await asyncio.to_thread(run_crawler_in_thread, url)
    print("✅ Content scraped successfully! Handing off to Gemini for Auditing...")

    # 👇 NEW PROMPT LOGIC ADDED HERE
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an elite curriculum architect and auditor. Your job is to extract, clean, and enhance a course syllabus from the provided webpage text.
        
        CRITICAL INSTRUCTIONS:
        1. REMOVE JUNK: Ruthlessly delete marketing fluff, "course introduction/welcome" videos, setup/installation guides, community links, and redundant summaries. Keep only core educational concepts.
        2. IDENTIFY GAPS: Analyze the overall subject matter. If the course is missing crucial foundational concepts or highly relevant advanced topics, ADD THEM into the appropriate modules to make the roadmap perfect.
        3. FLAG BONUS CONTENT: For any topic you extracted directly from the text, set 'bonus_content' to false. For any topic YOU added to fill a gap, set 'bonus_content' to true.
        
        Structure the output strictly as a logical, highly curated course roadmap. Ensure the output is consistent and professional."""),
        ("human", "Extract and enhance the roadmap from the following webpage content:\n\n{content}")
    ])

    chain = prompt | structured_llm
    result = await chain.ainvoke({"content": page_content})
    
    return result.model_dump()