import asyncio
from services.extractor import run_crawler_in_thread

def main():
    udemy_url = "https://www.udemy.com/course/the-complete-web-development-bootcamp/"
    namaste_url = "https://namastedev.com/learn/namaste-react"
    
    print("Testing crawler on Udemy...")
    try:
        content = run_crawler_in_thread(udemy_url)
        print(f"Crawler Udemy Success! Length: {len(content)}")
    except Exception as e:
        print(f"Crawler Udemy Failed: {e}")
        
    print("\nTesting crawler on NamasteDev...")
    try:
        content = run_crawler_in_thread(namaste_url)
        print(f"Crawler NamasteDev Success! Length: {len(content)}")
    except Exception as e:
        print(f"Crawler NamasteDev Failed: {e}")

if __name__ == "__main__":
    main()
