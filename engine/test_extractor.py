import asyncio
from services.extractor import _fetch_fallback_content

async def main():
    udemy_url = "https://www.udemy.com/course/the-complete-web-development-bootcamp/"
    namaste_url = "https://namastedev.com/learn/namaste-react"
    
    print("Testing Udemy...")
    try:
        udemy_content = await _fetch_fallback_content(udemy_url)
        print(f"Udemy Success! Length: {len(udemy_content)}")
    except Exception as e:
        print(f"Udemy Failed: {e}")
        
    print("\nTesting NamasteDev...")
    try:
        namaste_content = await _fetch_fallback_content(namaste_url)
        print(f"NamasteDev Success! Length: {len(namaste_content)}")
    except Exception as e:
        print(f"NamasteDev Failed: {e}")

if __name__ == "__main__":
    asyncio.run(main())
