import asyncio
import httpx

async def main():
    url = "https://www.udemy.com/course/the-complete-web-development-bootcamp/"
    proxy_url = f"https://api.allorigins.win/raw?url={url}"
    
    try:
        async with httpx.AsyncClient(follow_redirects=True) as client:
            resp = await client.get(proxy_url)
            print("Udemy Status:", resp.status_code)
            resp.raise_for_status()
            print("Length:", len(resp.text))
    except Exception as e:
        print("Udemy Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
