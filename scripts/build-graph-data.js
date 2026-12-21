/**
 * 扫描 docs/ 下的 Markdown，根据站内链接生成知识图谱数据。
 * 输出：static/graph-data.json
 *
 * slug 规则对齐 Docusaurus：
 * - 默认 numberPrefixParser（忽略日期如 2025-08）
 * - frontmatter slug 相对路径相对于文档所在目录
 * - index / README / 与父文件夹同名 → 目录索引页
 */
const fs = require('fs');
const path = require('path');
const {
  DefaultNumberPrefixParser,
  stripPathNumberPrefixes,
} = require('../node_modules/@docusaurus/plugin-content-docs/lib/numberPrefix.js');

const ROOT = path.join(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');
const OUT_FILE = path.join(ROOT, 'static', 'graph-data.json');

const SKIP_DIRS = new Set(['images', 'img', 'assets', 'node_modules']);

function walkMd(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    // Docusaurus 忽略下划线前缀的文件/目录，图谱保持一致，避免死链节点
    if (entry.name.startsWith('.') || entry.name.startsWith('_')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walkMd(full, files);
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function parseFrontmatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { frontmatter: {}, body: raw };
  const fm = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+)\s*:\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
      val = val.slice(1, -1);
    }
    fm[kv[1]] = val;
  }
  return { frontmatter: fm, body: raw.slice(m[0].length) };
}

function normalizeSlug(slug) {
  if (!slug) return '';
  let s = slug.trim();
  if (!s.startsWith('/')) s = '/' + s;
  // 首页特例
  if (s === '/') return '/';
  // 去掉末尾斜杠（除根外），统一比对
  if (s.length > 1 && s.endsWith('/')) s = s.slice(0, -1);
  return decodeURIComponent(s);
}

function isCategoryIndex(fileName, parentDirName) {
  const base = fileName.replace(/\.(md|mdx)$/i, '');
  const stripped = DefaultNumberPrefixParser(base).filename;
  if (/^(index|readme)$/i.test(stripped)) return true;
  if (parentDirName && stripped.toLowerCase() === parentDirName.toLowerCase()) return true;
  return false;
}

function fileToDefaultSlug(filePath) {
  let rel = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/');
  const ext = path.extname(rel);
  const withoutExt = rel.slice(0, -ext.length);
  const segments = withoutExt.split('/').filter(Boolean);
  if (segments.length === 0) return '/';

  const fileName = segments[segments.length - 1] + ext;
  const parentDirName = segments.length > 1 ? DefaultNumberPrefixParser(segments[segments.length - 2]).filename : '';

  let routePath = withoutExt;
  if (isCategoryIndex(fileName, parentDirName)) {
    routePath = segments.slice(0, -1).join('/');
  }

  routePath = stripPathNumberPrefixes(routePath, DefaultNumberPrefixParser);
  if (!routePath || routePath === 'intro' || routePath === 'index') return '/';
  return normalizeSlug('/' + routePath);
}

/** frontmatter.slug：以 / 开头为绝对；否则相对文档目录 */
function resolveDocSlug(filePath, frontmatter) {
  if (!frontmatter.slug) return fileToDefaultSlug(filePath);
  const raw = frontmatter.slug.trim();
  if (raw.startsWith('/')) return normalizeSlug(raw);

  let dir = path.relative(DOCS_DIR, path.dirname(filePath)).replace(/\\/g, '/');
  if (dir === '.') dir = '';
  dir = stripPathNumberPrefixes(dir, DefaultNumberPrefixParser);
  const joined = dir ? `${dir}/${raw}` : raw;
  return normalizeSlug('/' + joined);
}

function categoryOf(filePath) {
  const rel = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/');
  const top = rel.split('/')[0];
  if (!top || top.endsWith('.md') || top.endsWith('.mdx')) return '其它';
  return top;
}

function titleOf(frontmatter, body, filePath) {
  if (frontmatter.title) return frontmatter.title;
  if (frontmatter.sidebar_label) return frontmatter.sidebar_label;
  const h1 = body.match(/^#\s+(.+)$/m);
  if (h1) return h1[1].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
  return path.basename(filePath).replace(/\.(md|mdx)$/i, '');
}

/** 去掉代码块，避免误匹配链接 */
function stripCode(body) {
  return body
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]+`/g, '');
}

const LINK_RE = /!?\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
const WIKI_RE = /\[\[([^\]|#]+)(?:\|[^\]]+)?\]\]/g;

function resolveTargetFile(fromFile, href) {
  if (!href) return null;
  href = href.trim();
  if (/^(https?:|mailto:|tel:|data:)/i.test(href)) return null;
  if (href.startsWith('#')) return null;
  if (/\.(png|jpe?g|gif|svg|webp|pdf|mp4|zip|ipynb)$/i.test(href.split('#')[0])) return null;

  const hashIdx = href.indexOf('#');
  if (hashIdx >= 0) href = href.slice(0, hashIdx);
  if (!href) return null;

  // 绝对 URL 路径：不映射到文件，留给 slug 查找
  if (href.startsWith('/')) return { kind: 'slug', slug: normalizeSlug(href) };

  const fromDir = path.dirname(fromFile);
  let target = path.resolve(fromDir, href);
  if (!fs.existsSync(target)) {
    if (fs.existsSync(target + '.md')) target += '.md';
    else if (fs.existsSync(target + '.mdx')) target += '.mdx';
    else if (fs.existsSync(path.join(target, 'index.md'))) target = path.join(target, 'index.md');
    else if (fs.existsSync(path.join(target, 'index.mdx'))) target = path.join(target, 'index.mdx');
    else if (fs.existsSync(path.join(target, 'README.md'))) target = path.join(target, 'README.md');
    else return null;
  }
  if (!/\.(md|mdx)$/i.test(target)) return null;
  return { kind: 'file', file: target };
}

function main() {
  const files = walkMd(DOCS_DIR).filter(
    (f) => !path.relative(DOCS_DIR, f).replace(/\\/g, '/').startsWith('archived/')
  );
  /** @type {Map<string, {id:string,title:string,category:string,path:string}>} */
  const nodesBySlug = new Map();
  /** @type {Map<string, string>} filePath -> slug */
  const fileToSlug = new Map();
  /** title(lower) -> slug，用于 [[wiki]] */
  const titleIndex = new Map();

  const parsed = [];

  for (const file of files) {
    const raw = fs.readFileSync(file, 'utf-8');
    const { frontmatter, body } = parseFrontmatter(raw);
    const slug = resolveDocSlug(file, frontmatter);
    const title = titleOf(frontmatter, body, file);
    const category = categoryOf(file);
    const node = { id: slug, title, category, path: path.relative(DOCS_DIR, file).replace(/\\/g, '/') };
    nodesBySlug.set(slug, node);
    fileToSlug.set(path.normalize(file), slug);
    titleIndex.set(title.toLowerCase(), slug);
    parsed.push({ file, body, slug });
  }

  // 默认路径 slug → 实际 slug（兼容未去前缀 / 非索引形式的绝对链接）
  const defaultSlugToActual = new Map();
  for (const [file, slug] of fileToSlug) {
    defaultSlugToActual.set(fileToDefaultSlug(file), slug);
  }

  const edgeSet = new Set();
  const edges = [];

  function addEdge(a, b) {
    if (!a || !b || a === b) return;
    if (!nodesBySlug.has(a) || !nodesBySlug.has(b)) return;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (edgeSet.has(key)) return;
    edgeSet.add(key);
    edges.push({ source: a, target: b });
  }

  function resolveToActual(slugOrNull) {
    if (!slugOrNull) return null;
    if (nodesBySlug.has(slugOrNull)) return slugOrNull;
    if (defaultSlugToActual.has(slugOrNull)) return defaultSlugToActual.get(slugOrNull);
    // 兼容带数字前缀的旧链接：/毛选/src/068-xxx → /毛选/src/xxx
    const stripped = normalizeSlug(
      '/' + stripPathNumberPrefixes(slugOrNull.replace(/^\//, ''), DefaultNumberPrefixParser)
    );
    if (nodesBySlug.has(stripped)) return stripped;
    if (defaultSlugToActual.has(stripped)) return defaultSlugToActual.get(stripped);
    return null;
  }

  for (const { file, body, slug } of parsed) {
    const text = stripCode(body);

    LINK_RE.lastIndex = 0;
    let m;
    while ((m = LINK_RE.exec(text)) !== null) {
      if (m[0].startsWith('!')) continue;
      const target = resolveTargetFile(file, m[2]);
      if (!target) continue;
      let dest = null;
      if (target.kind === 'file') {
        dest = fileToSlug.get(path.normalize(target.file)) || null;
      } else {
        dest = resolveToActual(target.slug);
      }
      if (dest) addEdge(slug, dest);
    }

    WIKI_RE.lastIndex = 0;
    while ((m = WIKI_RE.exec(text)) !== null) {
      const title = m[1].trim().toLowerCase();
      const target = titleIndex.get(title);
      if (target) addEdge(slug, target);
    }
  }

  // 度数
  const deg = new Map();
  for (const n of nodesBySlug.values()) deg.set(n.id, 0);
  for (const e of edges) {
    deg.set(e.source, (deg.get(e.source) || 0) + 1);
    deg.set(e.target, (deg.get(e.target) || 0) + 1);
  }

  const nodes = [...nodesBySlug.values()].map((n) => ({
    ...n,
    deg: deg.get(n.id) || 0,
  }));

  const categories = [...new Set(nodes.map((n) => n.category))].sort();

  const data = {
    generatedAt: new Date().toISOString(),
    nodeCount: nodes.length,
    edgeCount: edges.length,
    categories,
    nodes,
    edges,
  };

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(data));
  console.log(
    `Graph data: ${nodes.length} nodes, ${edges.length} edges → ${path.relative(ROOT, OUT_FILE)}`
  );
  console.log('Categories:', categories.join(', '));
}

main();
