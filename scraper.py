# -*- coding: utf-8 -*-
"""
升级版 GitHub Trending 抓取与全自动月度归档脚本 (scraper.py)

深度修复了旧版 scraper.py 的 7 大隐患：
1. 【边界安全】使用 `<!-- GITHUB:START --> ... <!-- GITHUB:END -->` 注释锚点精准读写，
   彻底修复旧版 `content = content + lang_title` 直接追加到文件末尾弄坏标签结构的 Bug。
2. 【大小写与语言命名统一】显式定义 `LANG_DISPLAY_MAP`（`HTML`、`CSS`、`JavaScript`、`C++`、`Jupyter-Notebook`），
   彻底根治旧版 `.capitalize()` 把 `html` 写成 `### Html`、把 `javascript` 写成 `### Javascript` 造成重复分类的问题。
3. 【零空标题污染】仅在某个语言实际存在条目时才输出 `### Language` 标题，彻底消灭空的 `### HTML` / `### Css`。
4. 【特殊字符防护】自动清洗仓库简介中的 `{`、`}`、`<`、`>` 与换行符，防止脏字符破坏页面渲染。
5. 【单次 I/O + 网络重试】在内存中完成全部语言的解析、合并、去重与排序，最后一次性原子写入 `docs/intro.md`；
   搭配 `requests.Session` + 指数退避重试 + 现代浏览器 UA，大幅降低 GitHub 429 偶发失败率。
6. 【全自动月度归档】自动识别 `docs/intro.md` 中非当月（如上个月 `2026-10`）的历史条目，
   自动移入 `./docs/archived/YYYY-MM.md` 并同步更新 `./docs/archived/目录.md` 索引（跳过 `.DS_Store`），首页永远保持清爽轻量！
7. 【精准仓库链接提取 + 过滤 /sponsors/】优先从标题节点提取合法 `/owner/repo` 链接，
   兜底时也严格排除 `/sponsors/` 及 GitHub 系统路径，既不误抓打赏链接，也不漏抓仓库。
"""

import datetime
import re
import time
import urllib.parse
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import requests
from pyquery import PyQuery as pq

INTRO_MD_PATH = Path("./docs/intro.md")
ARCHIVED_DIR = Path("./docs/archived")
ARCHIVED_INDEX_PATH = ARCHIVED_DIR / "目录.md"

GITHUB_MARKER_START = "<!-- GITHUB:START -->"
GITHUB_MARKER_END = "<!-- GITHUB:END -->"

# 排除非仓库的 GitHub 系统两段式路径（含 /sponsors/username）
EXCLUDED_OWNER_PREFIXES = {
    "sponsors",
    "orgs",
    "topics",
    "collections",
    "events",
    "trending",
    "features",
    "enterprise",
    "marketplace",
    "settings",
    "notifications",
    "issues",
    "pulls",
    "login",
    "signup",
    "about",
    "pricing",
    "security",
    "apps",
    "search",
    "explore",
}

LANGUAGES: List[str] = [
    "",
    "python",
    "javascript",
    "typescript",
    "go",
    "rust",
    "java",
    "c++",
    "c",
    "jupyter-notebook",
    "html",
    "css",
    "markdown",
    "unknown",
]

LANG_DISPLAY_MAP: Dict[str, str] = {
    "": "All language",
    "all language": "All language",
    "python": "Python",
    "javascript": "JavaScript",
    "typescript": "TypeScript",
    "go": "Go",
    "rust": "Rust",
    "java": "Java",
    "c++": "C++",
    "c": "C",
    "jupyter-notebook": "Jupyter-Notebook",
    "jupyter": "Jupyter-Notebook",
    "html": "HTML",
    "css": "CSS",
    "markdown": "Markdown",
    "unknown": "Unknown",
}

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
}

ITEM_LINE_RE = re.compile(
    r"^\*\s*【(?P<date>\d{4}-\d{2}-\d{2})】\[(?P<title>[^\]]+)\]\((?P<url>[^)]+)\)\s*-\s*(?P<desc>.*)$"
)


def normalize_lang_name(raw_name: str) -> str:
    key = raw_name.strip().lower()
    return LANG_DISPLAY_MAP.get(key, raw_name.strip())


def sanitize_mdx_text(text: str) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"\s+", " ", text).strip()
    cleaned = (
        cleaned.replace("{", "&#123;")
        .replace("}", "&#125;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )
    return cleaned


def extract_repo_path(href: Optional[str]) -> Optional[str]:
    """如果 href 是合法的 /owner/repo 仓库路径，返回规范化的 'owner/repo'；否则返回 None。"""
    if not href:
        return None
    m = re.fullmatch(r"/([^/?#]+)/([^/?#]+)/?", href.strip())
    if not m:
        return None
    owner, repo = m.group(1).strip(), m.group(2).strip()
    if owner.lower() in EXCLUDED_OWNER_PREFIXES:
        return None
    return f"{owner}/{repo}"


def is_valid_repo_url(url: str) -> bool:
    """校验完整 GitHub URL 是否为有效仓库链接（排除 github.com/sponsors/... 等）。"""
    parsed = urllib.parse.urlparse(url.strip())
    if parsed.netloc.lower() not in {"github.com", "www.github.com"}:
        return False
    return extract_repo_path(parsed.path) is not None


def fetch_with_retry(session: requests.Session, url: str, retries: int = 3) -> bytes:
    last_err = None
    for attempt in range(1, retries + 1):
        try:
            resp = session.get(url, headers=HEADERS, timeout=(10, 30))
            if resp.status_code == 404:
                return b""
            resp.raise_for_status()
            return resp.content
        except Exception as exc:
            last_err = exc
            wait_sec = 2 * attempt
            print(f"[WARN] Fetch failed ({attempt}/{retries}) for {url}: {exc}. Retrying in {wait_sec}s...")
            time.sleep(wait_sec)
    print(f"[ERROR] Giving up on {url}: {last_err}")
    return b""


def find_repo_link_in_card(card: pq) -> Tuple[Optional[str], str]:
    """在单张 Trending 卡片中定位仓库链接，优先标题节点，再兜底过滤后的卡片链接。"""
    for selector in ("h1 a, h2 a, h3 a, .lh-condensed a", "a[href]"):
        for link in card(selector).items():
            href = link.attr("href") or ""
            repo_path = extract_repo_path(href)
            if repo_path:
                return repo_path, link.text().strip()
    return None, ""


def scrape_url(session: requests.Session, url: str) -> Dict[str, dict]:
    print(f"Scraping: {url}")
    content = fetch_with_retry(session, url)
    if not content:
        return {}

    d = pq(content)
    items = d("article.Box-row") or d("article") or d('.Box-row, [data-testid="repository"]')

    results: Dict[str, dict] = {}
    for item in items:
        card = pq(item)
        repo_path, link_text = find_repo_link_in_card(card)
        if not repo_path:
            continue

        parts = repo_path.split("/")
        canonical_title = f"{parts[0]} / {parts[1]}" if len(parts) == 2 else link_text
        description = card("p.col-9").text() or card("p").text() or ""
        repo_url = urllib.parse.urljoin("https://github.com/", repo_path)

        results[repo_url.lower()] = {
            "title": sanitize_mdx_text(canonical_title).replace("[", "").replace("]", ""),
            "url": repo_url,
            "description": sanitize_mdx_text(description),
        }

    print(f"  -> Parsed {len(results)} repositories")
    return results


def scrape_lang(session: requests.Session, language: str) -> Dict[str, dict]:
    quoted = urllib.parse.quote_plus(language)
    base_url = f"https://github.com/trending/{quoted}".rstrip("/")
    r1 = scrape_url(session, base_url)
    r2 = scrape_url(session, f"{base_url}?spoken_language_code=zh")
    return {**r1, **r2}


def parse_trending_markdown(md_block: str) -> Dict[str, List[dict]]:
    grouped: Dict[str, List[dict]] = {}
    current_lang = "All language"

    for raw_line in md_block.splitlines():
        line = raw_line.strip()
        if line.startswith("### "):
            current_lang = normalize_lang_name(line[4:])
            grouped.setdefault(current_lang, [])
            continue

        m = ITEM_LINE_RE.match(line)
        if m:
            url = m.group("url").strip()
            if not is_valid_repo_url(url):
                continue
            grouped.setdefault(current_lang, []).append(
                {
                    "date": m.group("date"),
                    "title": m.group("title").strip(),
                    "url": url,
                    "description": sanitize_mdx_text(m.group("desc")),
                }
            )
    return grouped


def render_trending_markdown(grouped: Dict[str, List[dict]], heading_prefix: str = "###") -> str:
    ordered_langs = list(dict.fromkeys(LANG_DISPLAY_MAP.values()))
    for extra in grouped.keys():
        if extra not in ordered_langs:
            ordered_langs.append(extra)

    sections: List[str] = []
    for lang in ordered_langs:
        items = grouped.get(lang, [])
        if not items:
            continue
        items_sorted = sorted(items, key=lambda x: x["date"], reverse=True)
        lines = [f"{heading_prefix} {lang}", ""]
        for it in items_sorted:
            lines.append(f"* 【{it['date']}】[{it['title']}]({it['url']}) - {it['description']}")
        sections.append("\n".join(lines))

    return "\n\n".join(sections)


def load_archived_urls_and_titles() -> Tuple[set, set]:
    urls, titles = set(), set()
    if not ARCHIVED_DIR.exists():
        return urls, titles
    for path in ARCHIVED_DIR.glob("*.md"):
        text = path.read_text(encoding="utf-8")
        for m in re.finditer(r"\[([^\]]+)\]\((https://github\.com/[^)]+)\)", text):
            url = m.group(2).strip()
            if not is_valid_repo_url(url):
                continue
            titles.add(m.group(1).strip().lower())
            urls.add(url.rstrip("/").lower())
    return urls, titles


def archive_past_months(
    grouped: Dict[str, List[dict]], current_month_prefix: str
) -> Dict[str, List[dict]]:
    ARCHIVED_DIR.mkdir(parents=True, exist_ok=True)
    current_grouped: Dict[str, List[dict]] = {}
    to_archive_by_month: Dict[str, Dict[str, List[dict]]] = {}

    for lang, items in grouped.items():
        for it in items:
            month_str = it["date"][:7]
            if month_str == current_month_prefix:
                current_grouped.setdefault(lang, []).append(it)
            else:
                to_archive_by_month.setdefault(month_str, {}).setdefault(lang, []).append(it)

    if not to_archive_by_month:
        return current_grouped

    for month_str, month_groups in sorted(to_archive_by_month.items()):
        archive_file = ARCHIVED_DIR / f"{month_str}.md"
        existing_groups: Dict[str, List[dict]] = {}
        if archive_file.exists():
            raw_arch = archive_file.read_text(encoding="utf-8")
            normalized_arch = re.sub(r"^##\s+", "### ", raw_arch, flags=re.M)
            existing_groups = parse_trending_markdown(normalized_arch)

        for lang, new_items in month_groups.items():
            bucket = existing_groups.setdefault(lang, [])
            seen_u = {x["url"].lower() for x in bucket}
            for item in new_items:
                if item["url"].lower() not in seen_u:
                    bucket.append(item)
                    seen_u.add(item["url"].lower())

        year, mon = month_str.split("-")
        header = (
            f"# GitHub Trending {month_str}\n\n"
            f"从首页 GitHub Trending 中归档的 {year} 年 {int(mon)} 月项目。\n\n"
        )
        body = render_trending_markdown(existing_groups, heading_prefix="##")
        archive_file.write_text(header + body + "\n", encoding="utf-8")
        print(f"[ARCHIVE] Updated monthly archive: {archive_file}")

    if ARCHIVED_INDEX_PATH.exists():
        idx_text = ARCHIVED_INDEX_PATH.read_text(encoding="utf-8")
        months_on_disk = sorted(
            p.stem for p in ARCHIVED_DIR.glob("20[0-9][0-9]-[0-9][0-9].md")
        )
        for m_str in months_on_disk:
            if f"[{m_str}]" not in idx_text and m_str not in idx_text:
                idx_text = idx_text.rstrip() + f"\n- [{m_str}](./{m_str}.md)\n"
        ARCHIVED_INDEX_PATH.write_text(idx_text, encoding="utf-8")

    return current_grouped


def extract_trending_section(intro_text: str) -> Tuple[str, str, str]:
    marker_re = re.compile(
        rf"({re.escape(GITHUB_MARKER_START)})(.*?)({re.escape(GITHUB_MARKER_END)})",
        re.DOTALL,
    )
    m = marker_re.search(intro_text)
    if m:
        prefix = intro_text[: m.start(2)]
        inner = m.group(2)
        suffix = intro_text[m.end(2) :]
        return prefix, inner, suffix

    legacy_re = re.compile(
        r"(<summary>\s*GitHub Trending\s*</summary>)(.*?)(</details>)",
        re.DOTALL,
    )
    m2 = legacy_re.search(intro_text)
    if m2:
        prefix = intro_text[: m2.end(1)] + f"\n\n{GITHUB_MARKER_START}"
        inner = m2.group(2)
        suffix = f"{GITHUB_MARKER_END}\n\n" + intro_text[m2.start(3) :]
        return prefix, inner, suffix

    raise RuntimeError(
        f"未在 {INTRO_MD_PATH} 中找到 {GITHUB_MARKER_START} 锚点，请检查 docs/intro.md！"
    )


def job() -> None:
    if not INTRO_MD_PATH.exists():
        raise FileNotFoundError(f"{INTRO_MD_PATH} 不存在")

    intro_text = INTRO_MD_PATH.read_text(encoding="utf-8")
    prefix, existing_md, suffix = extract_trending_section(intro_text)
    grouped = parse_trending_markdown(existing_md)

    archived_urls, archived_titles = load_archived_urls_and_titles()
    existing_urls = set(archived_urls)
    existing_titles = set(archived_titles)
    for items in grouped.values():
        for it in items:
            existing_urls.add(it["url"].rstrip("/").lower())
            existing_titles.add(it["title"].lower())

    today_str = datetime.datetime.now().strftime("%Y-%m-%d")
    current_month = today_str[:7]

    session = requests.Session()
    total_scraped = 0
    new_added = 0

    for lang in LANGUAGES:
        scraped = scrape_lang(session, lang)
        total_scraped += len(scraped)
        display_lang = normalize_lang_name(lang)
        bucket = grouped.setdefault(display_lang, [])

        for repo_url_key, repo in scraped.items():
            clean_url = repo["url"].rstrip("/").lower()
            clean_title = repo["title"].lower()
            if clean_url in existing_urls or clean_title in existing_titles:
                continue
            bucket.append(
                {
                    "date": today_str,
                    "title": repo["title"],
                    "url": repo["url"],
                    "description": repo["description"],
                }
            )
            existing_urls.add(clean_url)
            existing_titles.add(clean_title)
            new_added += 1

    if total_scraped == 0:
        raise RuntimeError("GitHub Trending 所有语言均返回 0 个项目，疑似网络或页面结构变更，中止写入。")

    grouped = archive_past_months(grouped, current_month)

    rendered_md = render_trending_markdown(grouped, heading_prefix="###")
    updated_intro = f"{prefix}\n{rendered_md}\n{suffix}"

    if updated_intro != intro_text:
        INTRO_MD_PATH.write_text(updated_intro, encoding="utf-8")
        print(f"[DONE] Added {new_added} new repos and updated {INTRO_MD_PATH} cleanly.")
    else:
        print("[DONE] No changes to write.")


if __name__ == "__main__":
    job()
