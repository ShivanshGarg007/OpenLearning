import asyncio
import re
import urllib.parse
import requests
import httpx

# ponytail: youtubesearchpython==1.6.6 still calls httpx.get/post(proxies=...), a kwarg
# httpx removed in 0.28. Can't pin httpx down since google-genai requires >=0.28.1.
# Shim strips the dead kwarg (no HTTP_PROXY/HTTPS_PROXY used here anyway).
# Upgrade path: drop this once youtubesearchpython ships an httpx>=0.28-compatible release.
_orig_get, _orig_post, _OrigAsyncClient = httpx.get, httpx.post, httpx.AsyncClient
httpx.get = lambda *a, **kw: _orig_get(*a, **{k: v for k, v in kw.items() if k != "proxies"})
httpx.post = lambda *a, **kw: _orig_post(*a, **{k: v for k, v in kw.items() if k != "proxies"})
httpx.AsyncClient = lambda *a, **kw: _OrigAsyncClient(*a, **{k: v for k, v in kw.items() if k != "proxies"})

from youtubesearchpython import VideosSearch

_YT_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9",
}


def _fallback_fetch_video(query: str):
    """Fallback parser for YouTube search result page when library lookup fails."""
    try:
        q = urllib.parse.quote_plus(query)
        url = f"https://www.youtube.com/results?search_query={q}"
        response = requests.get(url, headers=_YT_HEADERS, timeout=10)
        response.raise_for_status()

        matches = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', response.text)
        if not matches:
            return None

        # Fallback doesn't yield duration easily, but we try to grab the first one
        # as a last resort since we've already prepended -shorts.
        video_id = matches[0]
        return {
            "video_id": video_id,
            "title": query,
            "url": f"https://www.youtube.com/watch?v={video_id}",
            "thumbnail": f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
        }
    except Exception as e:
        print(f"❌ Fallback YouTube parse failed for '{query}': {e}")
        return None

def _parse_duration(duration_str: str) -> int:
    """Parses HH:MM:SS or MM:SS to seconds."""
    if not duration_str:
        return 0
    parts = duration_str.split(':')
    parts.reverse()
    seconds = 0
    for i, part in enumerate(parts):
        try:
            seconds += int(part) * (60 ** i)
        except ValueError:
            pass
    return seconds

def _sync_fetch_video(query: str):
    """Synchronously fetches a video without needing an API key."""
    try:
        videosSearch = VideosSearch(query, limit=10)
        result = videosSearch.result()

        if result and result.get('result'):
            for item in result['result']:
                duration_str = item.get('duration')
                duration_sec = _parse_duration(duration_str)
                # Ignore videos shorter than 3 minutes (180) to explicitly kill Shorts
                if duration_sec > 180:
                    return {
                        "video_id": item['id'],
                        "title": item['title'],
                        "url": item['link'],
                        "thumbnail": item['thumbnails'][0]['url'] if item.get('thumbnails') else None
                    }
    except Exception as e:
        print(f"❌ Python Error fetching query '{query}': {e}")

    # Fallback if the library fails completely
    fallback = _fallback_fetch_video(query)
    if fallback:
        return fallback

    return None

async def fetch_single_video(query: str, language: str = None):
    """Pushes the synchronous search into a background thread to keep FastAPI fast."""
    if language:
        # Appending language instruction to the search query
        query = f"{query} in {language} language"
    
    # Append -shorts to strictly avoid YouTube Shorts in the search results
    query = f"{query} -shorts long form tutorial"
    return await asyncio.to_thread(_sync_fetch_video, query)

async def _attach_video_to_topic(topic: dict, language: str = None):
    """Helper function to fetch the video and attach it directly to the topic dictionary."""
    query = topic.get("youtube_search_query")
    if query:
        video_data = await fetch_single_video(query, language)
        topic["video"] = video_data 

async def enrich_roadmap_with_videos(roadmap_data: dict, language: str = None) -> dict:
    """
    Takes the extracted Gemini JSON, extracts all queries, 
    and fetches the YouTube videos concurrently using the unofficial scraper.
    """
    print(f"\n[VIDEO] Fetching YouTube videos for all topics (No API Key needed!). Language constraint: {language or 'None'}")
    tasks = []
    
    for module in roadmap_data.get("modules", []):
        for topic in module.get("topics", []):
            tasks.append(_attach_video_to_topic(topic, language))
            
    await asyncio.gather(*tasks)
    
    print("✅ All YouTube videos attached successfully!")
    return roadmap_data