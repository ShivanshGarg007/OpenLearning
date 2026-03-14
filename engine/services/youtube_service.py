import os
import httpx
import asyncio
from dotenv import load_dotenv

load_dotenv()
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY")

async def fetch_single_video(query: str):
    """Hits the YouTube API to find the top search result for a specific query."""
    url = "https://www.googleapis.com/youtube/v3/search"
    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": 1,
        "key": YOUTUBE_API_KEY
    }
    
    # We use httpx because it allows non-blocking, asynchronous HTTP requests
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(url, params=params)
            response.raise_for_status()
            data = response.json()
            
            if data.get("items"):
                item = data["items"][0]
                return {
                    "video_id": item["id"]["videoId"],
                    "title": item["snippet"]["title"],
                    "url": f"https://www.youtube.com/watch?v={item['id']['videoId']}",
                    "thumbnail": item["snippet"]["thumbnails"]["high"]["url"]
                }
            return None
        except Exception as e:
            print(f"YouTube API Error for query '{query}': {e}")
            return None

async def _attach_video_to_topic(topic: dict):
    """Helper function to fetch the video and attach it directly to the topic dictionary."""
    query = topic.get("youtube_search_query")
    if query:
        video_data = await fetch_single_video(query)
        # Inject the video data right into the JSON
        topic["video"] = video_data 

async def enrich_roadmap_with_videos(roadmap_data: dict) -> dict:
    """
    Takes the extracted Gemini JSON, extracts all queries, 
    and fetches the YouTube videos concurrently for massive speed.
    """
    print("\n🎬 Fetching YouTube videos for all topics...")
    tasks = []
    
    # Loop through the roadmap and create a fetch task for every single topic
    for module in roadmap_data.get("modules", []):
        for topic in module.get("topics", []):
            tasks.append(_attach_video_to_topic(topic))
            
    # asyncio.gather fires all tasks at the exact same time!
    await asyncio.gather(*tasks)
    
    print("✅ All YouTube videos attached successfully!")
    return roadmap_data