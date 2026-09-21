import asyncio
import httpx
from bs4 import BeautifulSoup

async def main():
    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1",
    }
    
    url = "https://www.udemy.com/course/the-complete-web-development-bootcamp/"
    try:
        async with httpx.AsyncClient(headers=headers, follow_redirects=True) as client:
            resp = await client.get(url)
            print("Udemy Status:", resp.status_code)
            resp.raise_for_status()
    except Exception as e:
        print("Udemy Error:", e)

    url2 = "https://namastedev.com/learn/namaste-react"
    try:
        async with httpx.AsyncClient(headers=headers, follow_redirects=True) as client:
            resp = await client.get(url2)
            print("Namaste Status:", resp.status_code)
            resp.raise_for_status()
    except Exception as e:
        print("Namaste Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
