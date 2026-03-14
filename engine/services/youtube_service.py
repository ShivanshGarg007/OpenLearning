import asyncio
from youtubesearchpython import VideosSearch

def _sync_fetch_video(query: str):
    """Synchronously fetches a video without needing an API key."""
    try:
        videosSearch = VideosSearch(query, limit=1)
        result = videosSearch.result()
        
        if result and result.get('result'):
            item = result['result'][0]
            return {
                "video_id": item['id'],
                "title": item['title'],
                "url": item['link'],
                "thumbnail": item['thumbnails'][0]['url'] if item.get('thumbnails') else None
            }
        return None
    except Exception as e:
        print(f"❌ Python Error fetching query '{query}': {e}")
        return None

async def fetch_single_video(query: str):
    """Pushes the synchronous search into a background thread to keep FastAPI fast."""
    return await asyncio.to_thread(_sync_fetch_video, query)

async def _attach_video_to_topic(topic: dict):
    """Helper function to fetch the video and attach it directly to the topic dictionary."""
    query = topic.get("youtube_search_query")
    if query:
        video_data = await fetch_single_video(query)
        topic["video"] = video_data 

async def enrich_roadmap_with_videos(roadmap_data: dict) -> dict:
    """
    Takes the extracted Gemini JSON, extracts all queries, 
    and fetches the YouTube videos concurrently using the unofficial scraper.
    """
    print("\n🎬 Fetching YouTube videos for all topics (No API Key needed!)...")
    tasks = []
    
    for module in roadmap_data.get("modules", []):
        for topic in module.get("topics", []):
            tasks.append(_attach_video_to_topic(topic))
            
    await asyncio.gather(*tasks)
    
    print("✅ All YouTube videos attached successfully!")
    return roadmap_data