import React, {useState, useMemo, useRef, useEffect} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * 1. Hero 门户横幅组件
 */
export function HeroBanner({
  title = 'Coisini 的数字花园与个人知识库',
  subtitle = '系统沉淀 LLM 从零实现、计算机底层与算法、数学基础、阅读思辨与实用工具集。既是持续生长的个人第二大脑，也是每日聚合技术博客、精选视频与开源趋势的信息流中枢。',
  stats = [
    {num: '660+', label: '篇结构化笔记'},
    {num: '26', label: '节 LLM 实战手记'},
    {num: '10', label: '大知识领域'},
    {num: 'Daily', label: '自动化资讯流'},
  ],
}) {
  return (
    <section className="hp-hero">
      <div className="hp-hero__eyebrow">
        <span className="hp-hero__dot" />
        <span>Digital Garden · AI / CS / Math / Thinking</span>
      </div>
      <h1 className="hp-hero__title">{title}</h1>
      <p className="hp-hero__subtitle">{subtitle}</p>
      <div className="hp-hero__actions">
        <Link className="hp-btn hp-btn--primary" to="/llm-notebooks/">
          🚀 开始阅读 LLM 笔记
        </Link>
        <Link className="hp-btn hp-btn--secondary" to="/graph/">
          🕸️ 探索知识图谱
        </Link>
        <Link className="hp-btn hp-btn--secondary" to="/search/">
          🔍 全局检索文档
        </Link>
        <a
          className="hp-btn hp-btn--secondary"
          href="https://minddiy.top"
          target="_blank"
          rel="noopener noreferrer"
        >
          🏠 访问主站 ↗
        </a>
      </div>
      <div className="hp-stats">
        {stats.map((s) => (
          <div className="hp-stat" key={s.label}>
            <span className="hp-stat__num">{s.num}</span>
            <span className="hp-stat__label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * 2. 精选置顶双栏推荐卡片（保留原两张插画入口）
 */
export function FeaturedPicks() {
  const thumb1 = useBaseUrl(
    '/img/68747470733a2f2f692e696d6775722e636f6d2f5a64686174626a2e6a7067.jpg'
  );
  const thumb2 = useBaseUrl(
    '/img/imgi_111_81c970685bb24001a4b6f5933076ba22.jpg'
  );

  return (
    <div className="hp-featured-grid">
      <Link className="hp-featured-card" to="/分享/好玩的网站、工具/">
        <img
          className="hp-featured-card__thumb"
          src={thumb1}
          alt="好玩的网站与实用工具集"
          loading="lazy"
        />
        <div className="hp-featured-card__body">
          <span className="hp-featured-card__tag">✨ 精选常备清单</span>
          <h3 className="hp-featured-card__title">好玩的网站、神仙工具集</h3>
          <p className="hp-featured-card__desc">
            持续收集在线 LaTeX、临时网盘、AI 效率神器与趣味互联网角落，开箱即用。
          </p>
        </div>
      </Link>

      <Link className="hp-featured-card" to="/码农/Wake-Up/">
        <img
          className="hp-featured-card__thumb"
          src={thumb2}
          alt="Wake-Up 计算机基础与核心路线图"
          loading="lazy"
        />
        <div className="hp-featured-card__body">
          <span className="hp-featured-card__tag">⚡ 码农觉醒索引</span>
          <h3 className="hp-featured-card__title">Wake-Up · CS 核心基础总纲</h3>
          <p className="hp-featured-card__desc">
            计网、OS、数据库、设计模式、Linux 与李沐深度学习论文精读一站式索引。
          </p>
        </div>
      </Link>
    </div>
  );
}

/**
 * 3. 订阅文章交互面板
 */
export function ArticleFeedPanel({items, initialCount = 10}) {
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);

  const authors = useMemo(() => {
    const counts = {};
    items.forEach((it) => {
      counts[it.author] = (counts[it.author] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [items]);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      const matchAuthor = authorFilter === 'ALL' || it.author === authorFilter;
      const matchQuery =
        !query.trim() ||
        it.title.toLowerCase().includes(query.toLowerCase()) ||
        it.author.toLowerCase().includes(query.toLowerCase());
      return matchAuthor && matchQuery;
    });
  }, [items, authorFilter, query]);

  const visible = expanded ? filtered : filtered.slice(0, initialCount);

  return (
    <div className="hp-panel">
      <div className="hp-toolbar">
        <div className="hp-pills">
          <button
            type="button"
            className={`hp-pill ${authorFilter === 'ALL' ? 'hp-pill--active' : ''}`}
            onClick={() => {
              setAuthorFilter('ALL');
              setExpanded(false);
            }}
          >
            全部订阅 <span className="hp-pill__count">{items.length}</span>
          </button>
          {authors.map(([author, count]) => (
            <button
              type="button"
              key={author}
              className={`hp-pill ${authorFilter === author ? 'hp-pill--active' : ''}`}
              onClick={() => {
                setAuthorFilter(author);
                setExpanded(false);
              }}
            >
              {author} <span className="hp-pill__count">{count}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          className="hp-search-input"
          placeholder="筛选文章标题..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setExpanded(false);
          }}
        />
      </div>

      <ul className="hp-article-list">
        {visible.map((it, idx) => (
          <li className="hp-article-item" key={`${it.href}-${idx}`}>
            <div className="hp-article-item__left">
              <span className="hp-author-tag">{it.author}</span>
              <a
                className="hp-article-link"
                href={it.href}
                target="_blank"
                rel="noopener noreferrer"
                title={it.title}
              >
                {it.title}
              </a>
            </div>
            <span className="hp-article-date">{it.date}</span>
          </li>
        ))}
      </ul>

      {filtered.length > initialCount && (
        <button
          type="button"
          className="hp-more-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded
            ? '收起列表 ↑'
            : `展开剩余 ${filtered.length - initialCount} 篇文章 ↓`}
        </button>
      )}
    </div>
  );
}

/**
 * 4. 视频海报网格面板
 */
export function VideoGridPanel({videos, initialCount = 6}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? videos : videos.slice(0, initialCount);

  return (
    <div>
      <div className="hp-video-grid">
        {visible.map((v, idx) => (
          <a
            className="hp-video-card"
            href={v.href}
            target="_blank"
            rel="noopener noreferrer"
            key={`${v.href}-${idx}`}
          >
            <div className="hp-video-card__thumb-wrap">
              <img
                className="hp-video-card__thumb"
                src={v.thumb}
                alt={v.title}
                loading="lazy"
                onError={(e) => {
                  if (e.currentTarget.src.includes('maxresdefault.jpg')) {
                    e.currentTarget.src = e.currentTarget.src.replace(
                      'maxresdefault.jpg',
                      'hqdefault.jpg'
                    );
                  }
                }}
              />
              <span className="hp-video-card__play">▶ Watch</span>
            </div>
            <div className="hp-video-card__body">
              <h3 className="hp-video-card__title">{v.title}</h3>
              <span className="hp-video-card__date">📅 {v.date}</span>
            </div>
          </a>
        ))}
      </div>
      {videos.length > initialCount && (
        <button
          type="button"
          className="hp-more-btn"
          style={{marginBottom: '1.75rem'}}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded
            ? '收起更多视频 ↑'
            : `查看全部 ${videos.length} 个精选视频 ↓`}
        </button>
      )}
    </div>
  );
}

/**
 * 5. GitHub Trending 语言胶囊面板
 */
export function TrendingTabsPanel({groups, initialCount = 12}) {
  const [activeLang, setActiveLang] = useState(groups[0]?.lang || 'All language');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (groups.length > 0 && !groups.some((g) => g.lang === activeLang)) {
      setActiveLang(groups[0].lang);
    }
  }, [groups, activeLang]);

  const currentRepos = useMemo(() => {
    const found = groups.find((g) => g.lang === activeLang);
    const base = found ? found.repos : [];
    if (!query.trim()) return base;
    const q = query.toLowerCase();
    return base.filter(
      (r) =>
        r.repo.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q)
    );
  }, [groups, activeLang, query]);

  const visible = expanded ? currentRepos : currentRepos.slice(0, initialCount);

  return (
    <div className="hp-panel">
      <div className="hp-toolbar">
        <div className="hp-pills">
          {groups.map((g) => (
            <button
              type="button"
              key={g.lang}
              className={`hp-pill ${activeLang === g.lang ? 'hp-pill--active' : ''}`}
              onClick={() => {
                setActiveLang(g.lang);
                setExpanded(false);
              }}
            >
              {g.lang} <span className="hp-pill__count">{g.repos.length}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          className="hp-search-input"
          placeholder={`在 ${activeLang} 中搜索项目...`}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setExpanded(false);
          }}
        />
      </div>

      <div className="hp-repo-grid">
        {visible.map((r, idx) => (
          <a
            className="hp-repo-card"
            href={r.href}
            target="_blank"
            rel="noopener noreferrer"
            key={`${r.href}-${idx}`}
          >
            <div>
              <div className="hp-repo-card__head">
                <span className="hp-repo-card__name">{r.repo}</span>
                <span className="hp-repo-card__lang">{r.lang}</span>
              </div>
              <p className="hp-repo-card__desc">{r.desc}</p>
            </div>
            {r.date && <span className="hp-repo-card__meta">🔥 上榜日期：{r.date}</span>}
          </a>
        ))}
      </div>

      {currentRepos.length > initialCount && (
        <button
          type="button"
          className="hp-more-btn"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded
            ? '收起列表 ↑'
            : `展开 ${activeLang} 剩余 ${currentRepos.length - initialCount} 个开源项目 ↓`}
        </button>
      )}
    </div>
  );
}

/**
 * 6. 首页门户总容器（无缝接管 docs/intro.md 的 CommonMark 渲染产物）
 * 完美兼容 docusaurus.config.js 中的 markdown: { format: 'detect' }！
 */
export default function HomepagePortal({children}) {
  const rawRef = useRef(null);
  const [hydrated, setHydrated] = useState(false);
  const [articles, setArticles] = useState([]);
  const [videos, setVideos] = useState([]);
  const [ghGroups, setGhGroups] = useState([]);

  useEffect(() => {
    const root = rawRef.current;
    if (!root) return;

    // 1. 解析 Latest ARTICLES (位于 ARTICLES 标题之后、下一个 h2 之前的所有 li)
    const parsedArticles = [];
    const h2List = Array.from(root.querySelectorAll('h2'));
    const blogH2 = h2List.find((h) => /articles|文章/i.test(h.textContent || ''));
    if (blogH2) {
      let node = blogH2.nextElementSibling;
      while (node && node.tagName !== 'H2') {
        node.querySelectorAll('li').forEach((li) => {
          const a = li.querySelector('a');
          if (!a) return;
          const title = a.textContent?.trim() || '';
          const href = a.getAttribute('href') || '#';
          const fullText = li.textContent || '';
          const rest = fullText.replace(title, '').trim();
          const match = rest.match(/-\s*by\s+([^-]+)-\s*(.+)$/i);
          parsedArticles.push({
            title,
            href,
            author: match ? match[1].trim() : 'Blog',
            date: match ? match[2].trim() : rest.replace(/^-/, '').trim(),
          });
        });
        node = node.nextElementSibling;
      }
    }

    // 2. 解析 Latest VIDEOS (所有 table 内的 tr)
    const parsedVideos = [];
    root.querySelectorAll('table tr').forEach((tr) => {
      const tds = tr.querySelectorAll('td');
      if (tds.length < 3) return;
      const img = tds[0].querySelector('img');
      const link = tds[1].querySelector('a') || tds[0].querySelector('a');
      if (!link) return;
      const rawSrc = img?.getAttribute('src') || '';
      const safeSrc = rawSrc.replace(/^http:\/\//i, 'https://');
      parsedVideos.push({
        href: link.getAttribute('href') || '#',
        thumb: safeSrc,
        title: tds[1].textContent?.trim() || 'YouTube Video',
        date: tds[2].textContent?.trim() || '',
      });
    });

    // 3. 解析 GitHub Trending (所有 h3 语言分类及其后的 ul)
    const normalizeLang = (raw) => {
      const clean = raw.replace(/\u200b/g, '').trim();
      const upper = clean.toUpperCase();
      if (upper === 'HTML') return 'HTML';
      if (upper === 'CSS') return 'CSS';
      if (upper === 'JAVASCRIPT') return 'JavaScript';
      if (upper === 'TYPESCRIPT') return 'TypeScript';
      if (clean.toLowerCase().startsWith('jupyter')) return 'Jupyter';
      return clean;
    };

    const langMap = new Map();
    root.querySelectorAll('h3').forEach((h3) => {
      const lang = normalizeLang(h3.textContent || 'Other');
      if (!langMap.has(lang)) langMap.set(lang, []);
      const list = langMap.get(lang);

      let sib = h3.nextElementSibling;
      while (sib && !/^H[23]$/.test(sib.tagName)) {
        if (sib.tagName === 'UL') {
          sib.querySelectorAll('li').forEach((li) => {
            const a = li.querySelector('a');
            if (!a) return;
            const repoName = a.textContent?.trim() || '';
            const href = a.getAttribute('href') || '#';
            const full = li.textContent || '';
            const dateMatch = full.match(/【([^】]+)】/);
            const date = dateMatch ? dateMatch[1] : '';
            const desc = full
              .replace(/【[^】]+】/, '')
              .replace(repoName, '')
              .replace(/^\s*-\s*/, '')
              .trim();
            list.push({
              repo: repoName,
              href,
              date,
              desc: desc || '暂无仓库简介（点击前往 GitHub 查看详情）',
              lang,
            });
          });
        }
        sib = sib.nextElementSibling;
      }
    });

    const nonEmptyGroups = Array.from(langMap.entries())
      .filter(([, arr]) => arr.length > 0)
      .map(([lang, repos]) => ({lang, repos}));

    setArticles(parsedArticles);
    setVideos(parsedVideos);
    setGhGroups(nonEmptyGroups);
    setHydrated(true);
  }, [children]);

  return (
    <div>
      <HeroBanner />

      <div className="hp-section-head">
        <h2>✨ 常备精选索引</h2>
        <span className="hp-section-sub">保留原两张插画入口，重排为紧凑高颜值的双栏精选卡</span>
      </div>
      <FeaturedPicks />

      {hydrated && articles.length > 0 && (
        <>
          <div className="hp-section-head">
            <h2>🎯 最新订阅文章</h2>
            <span className="hp-section-sub">
              支持按博主一键筛选 + 实时标题检索 + 默认折叠展示前 10 篇
            </span>
          </div>
          <ArticleFeedPanel items={articles} initialCount={10} />
        </>
      )}

      {hydrated && videos.length > 0 && (
        <>
          <div className="hp-section-head">
            <h2>📹 精选视频动态</h2>
            <span className="hp-section-sub">
              16:9 现代海报网格替代老旧表格，自动修复 HTTP 混合内容告警
            </span>
          </div>
          <VideoGridPanel videos={videos} initialCount={6} />
        </>
      )}

      {hydrated && ghGroups.length > 0 && (
        <>
          <div className="hp-section-head">
            <h2>🔥 GitHub Trending 开源风向标</h2>
            <span className="hp-section-sub">
              语言胶囊分栏切换，自动合并大小写重复分类并剔除空分类
            </span>
          </div>
          <TrendingTabsPanel groups={ghGroups} initialCount={12} />
        </>
      )}

      {/* SSR 静态 HTML 保底渲染 + 客户端 DOM 数据源（0 水合冲突、100% 搜索引擎友好） */}
      <div
        ref={rawRef}
        style={hydrated ? {display: 'none'} : undefined}
        aria-hidden={hydrated ? 'true' : undefined}
      >
        {children}
      </div>
    </div>
  );
}
