from __future__ import annotations

import json
import re
import ssl
import time
import urllib.parse
import urllib.request
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[1]
PUBLIC_ROOT = PROJECT_ROOT / "public"
HOME_HTML = PROJECT_ROOT / "index.html"
CAMPAIGN_ROOT = PUBLIC_ROOT / "campaign" / "2025" / "50th" / "0905"
PROXY_URL = "http://127.0.0.1:7890"
TEXT_FILE_SUFFIXES = {".html", ".css", ".js", ".json", ".md", ".txt"}
ASSET_EXTENSIONS = {
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".svg",
    ".ico",
    ".mp4",
    ".css",
    ".js",
    ".json",
    ".html",
}
PAGE_TITLE_NAMES = [
    "pageTitle--all",
    "pageTitle--aw",
    "pageTitle--ag",
    "pageTitle--men",
    "pageTitle--mw",
    "pageTitle--mg",
    "pageTitle--women",
    "pageTitle--ww",
    "pageTitle--wg",
    "pageTitle--kids",
    "pageTitle--kw",
    "pageTitle--kg",
]


def build_opener() -> urllib.request.OpenerDirector:
    proxy = urllib.request.ProxyHandler({"http": PROXY_URL, "https": PROXY_URL})
    ssl_context = ssl.create_default_context()
    ssl_context.check_hostname = False
    ssl_context.verify_mode = ssl.CERT_NONE
    opener = urllib.request.build_opener(proxy, urllib.request.HTTPSHandler(context=ssl_context))
    opener.addheaders = [("User-Agent", "Mozilla/5.0")]
    return opener


def iter_text_files() -> list[Path]:
    files = [HOME_HTML]
    for path in PUBLIC_ROOT.rglob("*"):
        if path.is_file() and path.suffix.lower() in TEXT_FILE_SUFFIXES:
            files.append(path)
    return files


def collect_text_urls(files: list[Path]) -> set[str]:
    pattern = re.compile(
        r"https?://[^\s\"'<>\\)]+|"
        r"/campaign/2025/50th/[^\s\"'<>\\)]+|"
        r"/favicon\.ico"
    )
    urls: set[str] = set()

    for file in files:
        text = file.read_text(encoding="utf-8", errors="ignore")
        urls.update(pattern.findall(text))

    return urls


def collect_css_relative_assets(files: list[Path]) -> set[str]:
    urls: set[str] = set()

    for file in files:
        if file.suffix.lower() != ".css":
            continue

        text = file.read_text(encoding="utf-8", errors="ignore")
        for raw in re.findall(r"url\(([^)]+)\)", text):
            rel = raw.strip().strip("\"'")
            if not rel or rel.startswith("data:") or rel.startswith("http"):
                continue

            resolved = (file.parent / rel.split("?", 1)[0]).resolve()
            try:
                relative = resolved.relative_to(PUBLIC_ROOT)
            except ValueError:
                continue
            urls.add("/" + str(relative).replace("\\", "/"))

    return urls


def collect_item_assets() -> set[str]:
    urls: set[str] = set()
    item_json = CAMPAIGN_ROOT / "json" / "ships-items.json"
    data = json.loads(item_json.read_text(encoding="utf-8"))

    for item in data.get("itemList", []):
        for thumb in item.get("thum", "").split(","):
            thumb = thumb.strip()
            if not thumb:
                continue
            ext = ".png" if thumb.endswith("--1") else ".jpg"
            urls.add(f"/campaign/2025/50th/0905/img/contents/item/{thumb}{ext}")

        for detail in item.get("img", "").split(","):
            detail = detail.strip()
            if not detail:
                continue
            urls.add(f"/campaign/2025/50th/0905/img/contents/item/{detail}.jpg")

    for name in PAGE_TITLE_NAMES:
        urls.add(f"/campaign/2025/50th/0905/img/contents/pageTitle/{name}.png")

    for i in range(1, 24):
        urls.add(f"/campaign/2025/50th/0905/html/ibCopy{i}.html")

    urls.add("/campaign/2025/50th/0207/images/bnr_tartan_s.jpg")
    return urls


def normalize_remote(url: str) -> str | None:
    parsed = urllib.parse.urlparse(url)

    if parsed.scheme in {"http", "https"}:
        if parsed.netloc == "www.shipsltd.co.jp":
            return urllib.parse.urlunparse(("https", "www.shipsltd.co.jp", parsed.path, "", parsed.query, ""))
        if parsed.netloc == "ships-50th-mv.s3.ap-northeast-1.amazonaws.com":
            return urllib.parse.urlunparse(("https", parsed.netloc, parsed.path, "", parsed.query, ""))
        return None

    if url.startswith("/campaign/") or url.startswith("/favicon.ico"):
        return f"https://www.shipsltd.co.jp{url}"

    return None


def local_path_for(remote_url: str) -> Path:
    parsed = urllib.parse.urlparse(remote_url)
    clean_path = parsed.path.lstrip("/")

    if parsed.netloc == "ships-50th-mv.s3.ap-northeast-1.amazonaws.com":
        return PUBLIC_ROOT / "movie" / Path(clean_path).name

    return PUBLIC_ROOT / Path(clean_path)


def should_download(path: Path) -> bool:
    return path.suffix.lower() in ASSET_EXTENSIONS


def download_assets(urls: set[str]) -> tuple[list[Path], list[str]]:
    opener = build_opener()
    downloaded: list[Path] = []
    failed: list[str] = []

    for original in sorted(urls):
        remote = normalize_remote(original)
        if not remote:
            continue

        local_path = local_path_for(remote)
        if not should_download(local_path):
            continue

        if local_path.exists():
            continue

        local_path.parent.mkdir(parents=True, exist_ok=True)
        last_error: Exception | None = None
        for attempt in range(3):
            try:
                with opener.open(remote, timeout=60) as response:
                    local_path.write_bytes(response.read())
                downloaded.append(local_path)
                print(local_path)
                last_error = None
                break
            except Exception as exc:  # noqa: BLE001 - asset mirroring should continue on transient failures
                last_error = exc
                time.sleep(1.5 * (attempt + 1))

        if last_error is not None:
            failed.append(remote)
            print(f"FAILED {remote}: {last_error}")

    return downloaded, failed


def main() -> None:
    all_downloaded: list[Path] = []
    all_failed: list[str] = []

    for _ in range(2):
        text_files = iter_text_files()
        urls = collect_text_urls(text_files)
        urls.update(collect_css_relative_assets(text_files))
        urls.update(collect_item_assets())
        urls.add("https://ships-50th-mv.s3.ap-northeast-1.amazonaws.com/movie/movie.mp4?20250829")

        downloaded, failed = download_assets(urls)
        all_downloaded.extend(downloaded)
        all_failed = failed

    print(f"DOWNLOADED {len(all_downloaded)}")
    if all_failed:
        print(f"FAILED {len(all_failed)}")
        for url in all_failed:
            print(url)


if __name__ == "__main__":
    main()
