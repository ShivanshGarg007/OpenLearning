import io
import sys
import asyncio
from unittest.mock import patch
from services.extractor import extract_roadmap_from_url

async def main():
    # Simulate Windows console with cp1252 encoding
    cp1252_stdout = io.TextIOWrapper(io.BytesIO(), encoding='cp1252')
    original_stdout = sys.stdout
    sys.stdout = cp1252_stdout

    try:
        # Mock internal methods to avoid real network calls
        with patch('services.extractor._fetch_fallback_content', return_value="dummy content") as mock_fetch:
            with patch('services.extractor.run_crawler_in_thread', side_effect=Exception("mock error")):
                with patch('services.extractor._insightsai_extract_roadmap', return_value={"course_title": "Test"}):
                    # This should trigger the print statements with emojis
                    await extract_roadmap_from_url("http://example.com")
                    print("Test Passed: No UnicodeEncodeError raised.", file=original_stdout)
    except UnicodeEncodeError as e:
        print(f"Test Failed: UnicodeEncodeError raised: {e}", file=original_stdout)
        sys.exit(1)
    except Exception as e:
        print(f"Test Failed with unexpected error: {e}", file=original_stdout)
        sys.exit(1)
    finally:
        sys.stdout = original_stdout
        
if __name__ == "__main__":
    asyncio.run(main())
