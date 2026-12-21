"""Regression check for the SSRF guard added to /api/extract-course.

Plain assert-based self-check (no pytest in requirements.txt) — run with:
    python test_ssrf.py
"""
from services.extractor import _assert_safe_url, SSRFBlockedError


def test_blocks_private_and_loopback_hosts():
    for url in (
        "http://127.0.0.1/",
        "http://localhost/",
        "http://169.254.169.254/latest/meta-data/",  # cloud metadata endpoint
        "http://10.0.0.5/",
        "http://192.168.1.1/",
        "http://0.0.0.0/",
    ):
        try:
            _assert_safe_url(url)
        except SSRFBlockedError:
            continue
        raise AssertionError(f"expected SSRFBlockedError for {url!r}")


def test_blocks_non_http_scheme():
    try:
        _assert_safe_url("file:///etc/passwd")
    except SSRFBlockedError:
        return
    raise AssertionError("expected SSRFBlockedError for a file:// URL")


def test_allows_a_public_host():
    _assert_safe_url("https://example.com/")  # must not raise


if __name__ == "__main__":
    test_blocks_private_and_loopback_hosts()
    test_blocks_non_http_scheme()
    test_allows_a_public_host()
    print("OK: SSRF guard tests passed")
