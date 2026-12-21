import sys
import asyncio
import ipaddress
import re
import json
import os
import socket
from urllib.parse import urlsplit, urlunsplit
import httpx
from bs4 import BeautifulSoup
from pydantic import BaseModel, Field
from typing import List
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from dotenv import load_dotenv
from crawl4ai import AsyncWebCrawler, BrowserConfig, CrawlerRunConfig, CacheMode
from openai import AsyncOpenAI

load_dotenv()

# ==========================================
# 1. The Enriched JSON Schema (Updated!)
# ==========================================
class Topic(BaseModel):
    title: str = Field(description="The exact title of the lesson or topic")
    description: str = Field(description="A brief 1-2 sentence summary of what the user will learn.")
    youtube_search_query: str = Field(description="A highly optimized search query to find the best free long-form tutorial video for this specific topic on YouTube. Avoid queries that might return YouTube Shorts.")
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
    model="gemini-3.6-flash",
    temperature=0.2, # Slightly increased to allow creativity for generating missing topics
    max_retries=2
)
structured_llm = llm.with_structured_output(CourseRoadmap)


def _normalize_roadmap(roadmap: dict, max_modules: int = 8, max_topics_per_module: int = 6) -> dict:
    """Trim and sanitize roadmap so frontend gets stable, usable content."""
    modules = roadmap.get("modules") or []
    normalized_modules = []

    for module_index, module in enumerate(modules[:max_modules]):
        module_title = (module.get("module_title") or f"Module {module_index + 1}").strip()
        topics = module.get("topics") or []
        normalized_topics = []

        for topic in topics[:max_topics_per_module]:
            title = (topic.get("title") or "Untitled Topic").strip()
            if not title:
                continue

            description = (topic.get("description") or f"Learn {title} in practical context.").strip()
            query = (topic.get("youtube_search_query") or f"{title} tutorial").strip()
            bonus = bool(topic.get("bonus_content", False))

            # Keep search query clean and concise for better video matching.
            query = re.sub(r"\s+", " ", query)[:140]

            normalized_topics.append(
                {
                    "title": title,
                    "description": description,
                    "youtube_search_query": query,
                    "bonus_content": bonus,
                }
            )

        if normalized_topics:
            normalized_modules.append(
                {
                    "module_title": module_title,
                    "topics": normalized_topics,
                }
            )

    return {
        "course_title": (roadmap.get("course_title") or "Generated Course Roadmap").strip(),
        "estimated_difficulty": (roadmap.get("estimated_difficulty") or "Intermediate").strip(),
        "modules": normalized_modules,
    }

def _normalize_url(raw_url: str) -> str:
    url = (raw_url or "").strip()
    if not url:
        return url
    if not re.match(r"^https?://", url):
        url = f"https://{url}"
    parts = urlsplit(url)
    return urlunsplit((parts.scheme, parts.netloc, parts.path, parts.query, ""))


class SSRFBlockedError(Exception):
    """Raised when a user-supplied URL resolves to a non-public address."""


def _assert_safe_url(url: str) -> None:
    """Block the scraper from reaching loopback/private/link-local/metadata hosts.

    ponytail: resolves the hostname once up front, not per-redirect-hop, so a
    DNS-rebinding or server-side-redirect attack can still slip an internal
    fetch past this check. Upgrade path: make the crawler/fallback client
    re-validate each redirect target's resolved IP before following it.
    """
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https"):
        raise SSRFBlockedError(f"Unsupported URL scheme: {parts.scheme!r}")
    hostname = parts.hostname
    if not hostname:
        raise SSRFBlockedError("URL has no hostname.")
    try:
        resolved = socket.getaddrinfo(hostname, None)
    except socket.gaierror as e:
        raise SSRFBlockedError(f"Could not resolve host: {hostname}") from e
    for info in resolved:
        ip = ipaddress.ip_address(info[4][0])
        if ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_reserved or ip.is_multicast or ip.is_unspecified:
            raise SSRFBlockedError(f"Blocked request to non-public address: {hostname}")

async def _fetch_fallback_content(url: str) -> str:
    from curl_cffi.requests import AsyncSession
    async with AsyncSession(impersonate="chrome120", timeout=30) as client:
        response = await client.get(url)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, "html.parser")
        for tag in soup(["script", "style", "noscript"]):
            tag.decompose()
        text = " ".join(soup.get_text(separator=" ").split())
        return text[:120000]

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
        run_config = CrawlerRunConfig(cache_mode=CacheMode.ENABLED)
        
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
    normalized_url = _normalize_url(url)
    await asyncio.to_thread(_assert_safe_url, normalized_url)
    print(f"\n[START] Launching isolated headless browser to scrape: {normalized_url}...")
    try:
        page_content = await asyncio.to_thread(run_crawler_in_thread, normalized_url)
    except Exception as error:
        print(f"[WARN] Crawler failed: {error}. Falling back to direct fetch...")
        page_content = await _fetch_fallback_content(normalized_url)
    print("[SUCCESS] Content scraped successfully! Handing off to Gemini for Auditing...")

    # 👇 NEW PROMPT LOGIC ADDED HERE
    prompt = ChatPromptTemplate.from_messages([
        ("system", """You are an elite curriculum architect and auditor. Your job is to extract, clean, and enhance a course syllabus from the provided webpage text.
        
        CRITICAL INSTRUCTIONS:
        1. REMOVE JUNK: Ruthlessly delete marketing fluff, "course introduction/welcome" videos, setup/installation guides, community links, and redundant summaries. Keep only core educational concepts.
        2. IDENTIFY GAPS: Analyze the overall subject matter. If the course is missing crucial foundational concepts or highly relevant advanced topics, ADD THEM into the appropriate modules to make the roadmap perfect.
        3. FLAG BONUS CONTENT: For any topic you extracted directly from the text, set 'bonus_content' to false. For any topic YOU added to fill a gap, set 'bonus_content' to true.
        4. SIZE LIMITS: Output 5-8 modules only. Output 3-6 topics per module only.
        5. DEDUPLICATE: Avoid repeated topics/modules and keep titles concise.
        
        Structure the output strictly as a logical, highly curated course roadmap. Ensure the output is consistent and professional."""),
        ("human", "Extract and enhance the roadmap from the following webpage content:\n\n{content}")
    ])

    try:
        return await _insightsai_extract_roadmap(page_content)
    except Exception as insights_e:
        print(f"[extractor] InsightsAI failed: {insights_e}. Falling back to Gemini...")
        try:
            chain = prompt | structured_llm
            result = await chain.ainvoke({"content": page_content})
            return _normalize_roadmap(result.model_dump())
        except Exception as gemini_e:
            print(f"[extractor] Gemini failed: {gemini_e}. Falling back to Groq...")
            return await _groq_extract_roadmap(page_content)


_EXTRACTOR_SYSTEM = """You are an elite curriculum architect and auditor extracting a course syllabus from webpage text.
Return JSON matching this schema exactly:
{"course_title":"...","estimated_difficulty":"Beginner|Intermediate|Advanced","modules":[{"module_title":"...","topics":[{"title":"...","description":"...","youtube_search_query":"...","bonus_content":false}]}]}
Rules: 5-8 modules, 3-6 topics each. Remove junk. Add bridge topics (bonus_content=true). Deduplicate. Return ONLY valid JSON."""

async def _groq_extract_roadmap(page_content: str) -> dict:
    """Fallback extractor using Groq with two key attempts."""
    keys = [k for k in [os.getenv("GROQ_API_KEY"), os.getenv("GROQ_API_KEY1")] if k]
    last_err = None
    for key in keys:
        try:
            client = AsyncOpenAI(api_key=key, base_url="https://api.groq.com/openai/v1")
            # Groq has token limits; truncate content to ~6000 chars
            resp = await client.chat.completions.create(
                model="openai/gpt-oss-120b",
                messages=[
                    {"role": "system", "content": _EXTRACTOR_SYSTEM},
                    {"role": "user", "content": f"Extract and enhance the roadmap from:\n\n{page_content[:6000]}"},
                ],
                temperature=0.2,
                response_format={"type": "json_object"},
            )
            data = json.loads(resp.choices[0].message.content)
            return _normalize_roadmap(data)
        except Exception as ex:
            last_err = ex
            print(f"[extractor] Groq key failed: {ex}")
    print(f"[extractor] All Groq keys failed. Trying InsightsAI fallback...")
    return await _insightsai_extract_roadmap(page_content)

async def _insightsai_extract_roadmap(page_content: str) -> dict:
    import httpx
    url = "https://insights-ai.info/api/apps/6960af55d740f6d891a60e24/integration-endpoints/Core/InvokeLLM"
    headers = {"Content-Type": "application/json", "x-app-id": "6960af55d740f6d891a60e24"}
    
    full_prompt = (
        _EXTRACTOR_SYSTEM + 
        f"\n\nExtract and enhance the roadmap from:\n\n{page_content[:6000]}\n\n"
        "IMPORTANT: Return ONLY valid JSON matching the schema. Do not include markdown formatting or extra text."
    )
    
    async with httpx.AsyncClient() as client:
        resp = await client.post(url, json={"prompt": full_prompt, "model": "gemini_3_8_flash"}, headers=headers, timeout=60.0)
        resp.raise_for_status()
        try:
            content = resp.json()
            if isinstance(content, str):
                data = json.loads(content)
            else:
                data = content
            return _normalize_roadmap(data)
        except Exception as e:
            raise RuntimeError(f"InsightsAI failed to return valid JSON: {e}")