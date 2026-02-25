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
# 1. The Enriched JSON Schema
# ==========================================
class Topic(BaseModel):
    title: str = Field(description="The exact title of the lesson or topic")
    description: str = Field(description="A brief 1-2 sentence summary of what the user will learn.")
    youtube_search_query: str = Field(description="A highly optimized search query to find the best free tutorial video for this specific topic on YouTube. (e.g., 'React hooks tutorial').")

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
llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0.1, 
    max_retries=2
)
structured_llm = llm.with_structured_output(CourseRoadmap)

# ==========================================
# 3. Thread-Isolated Extraction Logic
# ==========================================
def run_crawler_in_thread(url: str) -> str:
    """Runs Crawl4AI in a completely isolated thread, safe from Uvicorn's event loop."""
    
    # 1. Apply the Windows fix ONLY to this specific thread
    if sys.platform == "win32":
        asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())
    
    # 2. Create a fresh, uncontaminated event loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    
    # 3. The actual asynchronous crawling logic
    async def _crawl():
        browser_config = BrowserConfig(headless=True)
        run_config = CrawlerRunConfig(cache_mode=CacheMode.BYPASS)
        
        async with AsyncWebCrawler(config=browser_config) as crawler:
            result = await crawler.arun(url=url, config=run_config)
            if result.success:
                return result.markdown
            else:
                raise Exception(f"Failed to crawl website: {result.error_message}")

    # 4. Execute the loop and clean up
    try:
        return loop.run_until_complete(_crawl())
    finally:
        loop.close()

async def extract_roadmap_from_url(url: str):
    """Passes the isolated crawler to FastAPI and uses Gemini to extract the syllabus."""
    
    print(f"\n🚀 Launching isolated headless browser to scrape: {url}...")
    
    # asyncio.to_thread runs the blocking function in the background without freezing the API
    page_content = await asyncio.to_thread(run_crawler_in_thread, url)
    
    print("✅ Content scraped successfully! Handing off to Gemini...")

    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are an expert curriculum extractor. Your job is to extract the course syllabus or roadmap from the provided webpage text. Ignore user reviews, author bios, and generic website footers. Structure the output strictly as a course roadmap."),
        ("human", "Extract the roadmap from the following webpage content:\n\n{content}")
    ])

    chain = prompt | structured_llm
    result = await chain.ainvoke({"content": page_content})
    
    return result.model_dump()