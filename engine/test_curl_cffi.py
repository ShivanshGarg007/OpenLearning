import asyncio
from curl_cffi.requests import AsyncSession

async def main():
    url = "https://www.udemy.com/course/the-complete-web-development-bootcamp/"
    url2 = "https://namastedev.com/learn/namaste-react"
    
    try:
        async with AsyncSession(impersonate="chrome120") as s:
            r = await s.get(url)
            print("Udemy Status:", r.status_code)
            if r.status_code == 200:
                print("Udemy Success!")
    except Exception as e:
        print("Udemy Error:", e)

    try:
        async with AsyncSession(impersonate="chrome120") as s:
            r = await s.get(url2)
            print("Namaste Status:", r.status_code)
            if r.status_code == 200:
                print("Namaste Success!")
    except Exception as e:
        print("Namaste Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
