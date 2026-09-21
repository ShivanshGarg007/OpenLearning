import asyncio
import httpx

async def main():
    url = "https://www.udemy.com/course/the-complete-web-development-bootcamp/"
    jina_url = f"https://r.jina.ai/{url}"
    
    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=30) as client:
            resp = await client.get(jina_url)
            print("Udemy Status:", resp.status_code)
            resp.raise_for_status()
            print("Length:", len(resp.text))
            if len(resp.text) > 0:
                print(resp.text[:200])
    except Exception as e:
        print("Udemy Error:", e)

    url2 = "https://namastedev.com/learn/namaste-react"
    jina_url2 = f"https://r.jina.ai/{url2}"
    
    try:
        async with httpx.AsyncClient(follow_redirects=True, timeout=30) as client:
            resp = await client.get(jina_url2)
            print("Namaste Status:", resp.status_code)
            resp.raise_for_status()
            print("Length:", len(resp.text))
    except Exception as e:
        print("Namaste Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
