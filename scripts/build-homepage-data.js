/**
 * 构建期解析 docs/intro.md，产出首页门户所需的结构化静态数据。
 * 输出：src/data/homepageData.json
 *
 * 设计目标（P2）：
 * - 首页不再在浏览器里「先渲染原始 Markdown、再用 querySelectorAll 抓 DOM」，
 *   改为编译前一次性解析，首页组件直接 import JSON，SSR 直出卡片结构。
 * - 数据源唯一：docs/intro.md。由 .github workflow / scraper.py 更新的三个区块
 *   （BLOG / YOUTUBE / GITHUB）仍写在 intro.md 里，本脚本只读取、不写回。
 *
 * 解析规则与旧的客户端 DOM 解析（HomepagePortal useEffect）保持一致：
 * - 文章：BLOG 区块内的 <li data-author data-date><a href>标题</a> ...
 * - 视频：YOUTUBE 区块表格，三列分别为 封面 / 标题 / 发布时间
 * - 开源：GitHub Trending 区块，`### 语言` 分组下的 `* 【日期】[repo](url) - 描述`
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SOURCE_FILE = path.join(ROOT, 'docs', 'intro.md');
const OUT_FILE = path.join(ROOT, 'src', 'data', 'homepageData.json');

const FALLBACK_REPO_DESC = '暂无仓库简介（点击前往 GitHub 查看详情）';
const YT_THUMB_DIR = path.join(ROOT, 'static', 'img', 'yt-thumbs');

/* ------------------------------------------------------------------ */
/* 文本工具                                                            */
/* ------------------------------------------------------------------ */

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  lpar: '(',
  rpar: ')',
  colon: ':',
  hyphen: '-',
  hellip: '…',
  mdash: '—',
  ndash: '–',
};

/** 单次解码 HTML 实体，行为对齐浏览器 textContent（`&amp;amp;` → `&amp;`） */
function decodeEntities(str) {
  if (!str || !str.includes('&')) return str;
  return str.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, code) => {
    if (code[0] === '#') {
      const num = code[1] === 'x' || code[1] === 'X'
        ? parseInt(code.slice(2), 16)
        : parseInt(code.slice(1), 10);
      return Number.isFinite(num) ? String.fromCodePoint(num) : match;
    }
    const named = NAMED_ENTITIES[code.toLowerCase()];
    return named === undefined ? match : named;
  });
}

function stripTags(html) {
  return decodeEntities((html || '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

/** 轻量 Markdown 行内语法转纯文本，等价于浏览器渲染后取 textContent */
function inlineMarkdownToText(str) {
  return (str || '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function attr(attrs, name) {
  const re = new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i');
  const m = attrs.match(re);
  return m ? decodeEntities(m[1]).trim() : '';
}

function readBlock(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker);
  if (start < 0 || end < 0 || end <= start) {
    throw new Error(`docs/intro.md 缺少区块标记 ${startMarker} ... ${endMarker}`);
  }
  return source.slice(start + startMarker.length, end);
}

/** YouTube 缩略图兜底：从链接里还原 video id */
function deriveYoutubeThumb(href) {
  const m = (href || '').match(/(?:v=|shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return m ? `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` : '';
}

/* ------------------------------------------------------------------ */
/* 三个区块的解析                                                      */
/* ------------------------------------------------------------------ */

function parseArticles(block) {
  const items = [];
  const liRe = /<li\b([^>]*)>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = liRe.exec(block)) !== null) {
    const attrs = m[1];
    const inner = m[2];
    const link = inner.match(/<a\b[^>]*href\s*=\s*"([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!link) continue;

    const title = stripTags(link[2]);
    if (!title) continue;

    let author = attr(attrs, 'data-author');
    let date = attr(attrs, 'data-date');

    // 兼容没有 data-* 属性的历史条目：`标题 - by 作者 - 日期`
    if (!author || !date) {
      const rest = stripTags(inner).replace(title, '').trim();
      const matched = rest.match(/-\s*by\s+([^-]+?)-\s*(.+)$/i);
      if (matched) {
        author = author || matched[1].trim();
        date = date || matched[2].trim();
      } else {
        date = date || rest.replace(/^-/, '').trim();
      }
    }

    items.push({
      title,
      href: decodeEntities(link[1]).trim() || '#',
      author: author || 'Blog',
      date: date || '',
    });
  }
  return items;
}

function parseVideos(block) {
  const items = [];
  const rowRe = /<tr>([\s\S]*?)<\/tr>/gi;
  let row;
  while ((row = rowRe.exec(block)) !== null) {
    const tds = [];
    const tdRe = /<td>([\s\S]*?)<\/td>/gi;
    let cell;
    while ((cell = tdRe.exec(row[1])) !== null) tds.push(cell[1]);
    if (tds.length < 3) continue; // 跳过表头等非数据行

    const coverCell = tds[0];
    const titleCell = tds[1];

    const coverHref = coverCell.match(/<a\b[^>]*href\s*=\s*"([^"]*)"[^>]*>/i);
    const titleLink = titleCell.match(/<a\b[^>]*href\s*=\s*"([^"]*)"[^>]*>([\s\S]*?)<\/a>/i);
    const href = decodeEntities((titleLink && titleLink[1]) || (coverHref && coverHref[1]) || '').trim();
    if (!href) continue;

    const img = coverCell.match(/<img\b[^>]*src\s*=\s*"([^"]*)"[^>]*>/i);
    let thumb = decodeEntities(img ? img[1] : '').trim();
    thumb = thumb.replace(/^http:\/\//i, 'https://');
    if (!thumb) thumb = deriveYoutubeThumb(href);

    const title = stripTags(titleLink ? titleLink[2] : titleCell) || 'YouTube Video';
    const date = stripTags(tds[2]);

    thumb = localizeYoutubeThumb(thumb, href);

    items.push({href, thumb, title, date});
  }
  return items;
}

/** 把 YouTube 封面下载到 static/img/yt-thumbs，返回站内路径；失败则回退远端 URL */
function localizeYoutubeThumb(thumb, href) {
  const id = (href || '').match(/(?:v=|shorts\/|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (!id) return thumb;
  const file = path.join(YT_THUMB_DIR, `${id[1]}.jpg`);
  const publicPath = `/img/yt-thumbs/${id[1]}.jpg`;
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) return publicPath;
  if (!thumb) return publicPath;
  // i.ytimg.com 在部分网络下不可直连，改用图片代理回源
  const proxy = `https://images.weserv.nl/?url=${encodeURIComponent(
    `i.ytimg.com/vi/${id[1]}/hqdefault.jpg`
  )}`;
  try {
    fs.mkdirSync(YT_THUMB_DIR, {recursive: true});
    const {execFileSync} = require('child_process');
    for (const src of [thumb, proxy]) {
      try {
        execFileSync('curl', ['-sL', '--max-time', '20', '-A', 'Mozilla/5.0', '-o', file, src], {
          stdio: 'ignore',
        });
      } catch (_) {
        /* 单个源失败继续尝试下一个 */
      }
      if (fs.existsSync(file) && fs.statSync(file).size > 1000) return publicPath;
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  } catch (e) {
    /* 网络不可用：保留远端地址 */
  }
  return thumb;
}

/** 统计站内真实文档数 / LLM 笔记节数，供首页 Hero 动态展示 */
function collectCounts() {
  let docCount = 0;
  let notebookCount = 0;
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (['images', 'node_modules', 'archived'].includes(entry.name)) continue;
        walk(full);
      } else if (entry.name.endsWith('.md')) {
        docCount += 1;
        if (/^0[1-9]-|^[1-3][0-9]-/.test(entry.name) && full.includes(path.join('docs', 'notebooks'))) {
          notebookCount += 1;
        }
      }
    }
  };
  walk(path.join(ROOT, 'docs'));
  return {docCount, notebookCount};
}

function normalizeLang(raw) {
  const clean = (raw || '').replace(/\u200b/g, '').trim();
  if (!clean) return 'Other';
  const upper = clean.toUpperCase();
  if (upper === 'HTML') return 'HTML';
  if (upper === 'CSS') return 'CSS';
  if (upper === 'JAVASCRIPT') return 'JavaScript';
  if (upper === 'TYPESCRIPT') return 'TypeScript';
  if (clean.toLowerCase().startsWith('jupyter')) return 'Jupyter';
  return clean;
}

function parseTrending(block) {
  const groups = [];
  const byLang = new Map();
  let current = null;

  const ensureGroup = (lang) => {
    if (byLang.has(lang)) return byLang.get(lang);
    const group = {lang, repos: []};
    byLang.set(lang, group);
    groups.push(group);
    return group;
  };

  const lines = block.split(/\r?\n/);
  for (const line of lines) {
    const heading = line.match(/^###\s+(.+?)\s*$/);
    if (heading) {
      current = ensureGroup(normalizeLang(heading[1]));
      continue;
    }
    if (/^##\s+/.test(line)) {
      current = null;
      continue;
    }

    const repoLine = line.match(/^\s*[*+-]\s+【([^】]*)】\s*\[([^\]]+)\]\(([^)\s]+)\)\s*(?:-\s*(.*))?$/);
    if (!repoLine) continue;
    if (!current) current = ensureGroup('Other');

    const date = repoLine[1].trim();
    const repo = decodeEntities(repoLine[2]).replace(/\s+/g, ' ').trim();
    const href = decodeEntities(repoLine[3]).trim();
    const desc = inlineMarkdownToText(repoLine[4] || '') || FALLBACK_REPO_DESC;

    current.repos.push({repo, href, date, desc, lang: current.lang});
  }

  return groups.filter((g) => g.repos.length > 0);
}

/* ------------------------------------------------------------------ */

function main() {
  if (!fs.existsSync(SOURCE_FILE)) {
    throw new Error(`数据源不存在：${path.relative(ROOT, SOURCE_FILE)}`);
  }

  const source = fs.readFileSync(SOURCE_FILE, 'utf-8');

  const articles = parseArticles(readBlock(source, '<!-- BLOG:START -->', '<!-- BLOG:END -->'));
  const videos = parseVideos(readBlock(source, '<!-- YOUTUBE:START -->', '<!-- YOUTUBE:END -->'));
  const trending = parseTrending(readBlock(source, '<!-- GITHUB:START -->', '<!-- GITHUB:END -->'));

  const emptyBlocks = [];
  if (!articles.length) emptyBlocks.push('BLOG');
  if (!videos.length) emptyBlocks.push('YOUTUBE');
  if (!trending.length) emptyBlocks.push('GITHUB');
  if (emptyBlocks.length) {
    throw new Error(`未解析到内容的区块：${emptyBlocks.join(', ')}，请检查 docs/intro.md 的格式`);
  }

  const repoCount = trending.reduce((sum, g) => sum + g.repos.length, 0);
  const {docCount, notebookCount} = collectCounts();

  const data = {
    source: 'docs/intro.md',
    articles,
    videos,
    trending,
    counts: {
      articles: articles.length,
      videos: videos.length,
      repos: repoCount,
      languages: trending.length,
      docCount,
      notebookCount,
    },
  };

  fs.mkdirSync(path.dirname(OUT_FILE), {recursive: true});
  fs.writeFileSync(OUT_FILE, `${JSON.stringify(data, null, 2)}\n`);

  console.log(
    `Homepage data: ${articles.length} articles, ${videos.length} videos, ` +
      `${repoCount} repos / ${trending.length} languages, ${docCount} docs / ${notebookCount} notebooks → ` +
      `${path.relative(ROOT, OUT_FILE)} (${(fs.statSync(OUT_FILE).size / 1024).toFixed(1)} KB)`
  );

}

try {
  main();
} catch (error) {
  console.error(`✖ build-homepage-data 失败：${error.message}`);
  process.exit(1);
}
