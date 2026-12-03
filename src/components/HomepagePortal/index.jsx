import React, {useState, useMemo, useEffect} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import homepageData from '../../data/homepageData.json';

/**
 * 首页门户组件（静态数据直出版）
 *
 * 数据来源：src/data/homepageData.json
 * 由 scripts/build-homepage-data.js 在 `prestart` / `build` 阶段解析 docs/intro.md 生成，
 * 首页不再在浏览器端抓取原始 Markdown 的 DOM，因此：
 * - SSR 首屏即输出完整卡片结构，弱网下不再出现「先闪旧版列表再变卡片」的 FOUC；
 * - 页面内不再同时携带「原始列表 + 卡片」两份数据，HTML 体积显著下降；
 * - 搜索引擎抓取到的就是排版后的门户内容。
 */

// 直接按属性取值（避免对 JSON 模块做顶层解构，部分构建链会在此处生成非法代码）
const ARTICLES = (homepageData && homepageData.articles) || [];
const VIDEOS = (homepageData && homepageData.videos) || [];
const TRENDING = (homepageData && homepageData.trending) || [];

/**
 * 1. Hero 门户横幅组件
 */
export function HeroBanner({
  title = 'Coisini 的数字花园与个人知识库',
  subtitle = '系统沉淀 LLM 从零实现、计算机底层与算法、数学基础、阅读思辨与实用工具集。既是持续生长的个人第二大脑，也是每日聚合技术博客、精选视频与开源趋势的信息流中枢。',
  stats,
}) {
  const counts = (homepageData && homepageData.counts) || {};
  const finalStats = stats || [
    {num: counts.docCount ? `${counts.docCount}` : '600+', label: '篇结构化笔记'},
    {num: counts.notebookCount ? `${counts.notebookCount}` : '39', label: '节 LLM 实战手记'},
    {num: '10', label: '大知识领域'},
    {num: 'Daily', label: '自动化资讯流'},
  ];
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
        <button
          type="button"
          className="hp-btn hp-btn--secondary"
          onClick={() => document.querySelector('.DocSearch-Button')?.click()}
        >
          🔍 站内搜索（⌘K）
        </button>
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
        {finalStats.map((s) => (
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
export function ArticleFeedPanel({items = ARTICLES, initialCount = 10}) {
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
export function VideoGridPanel({videos: videoItems = VIDEOS, initialCount = 6}) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? videoItems : videoItems.slice(0, initialCount);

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
                  const img = e.currentTarget;
                  if (img.src.includes('maxresdefault.jpg')) {
                    img.src = img.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
                    return;
                  }
                  // 图床被墙 / 已裂：隐藏图片，回退到 CSS 渐变占位，避免整排空白
                  img.style.display = 'none';
                  if (img.parentElement) {
                    img.parentElement.classList.add('hp-video-card__thumb--fallback');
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
      {videoItems.length > initialCount && (
        <button
          type="button"
          className="hp-more-btn"
          style={{marginBottom: '1.75rem'}}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded
            ? '收起更多视频 ↑'
            : `查看全部 ${videoItems.length} 个精选视频 ↓`}
        </button>
      )}
    </div>
  );
}

/**
 * 5. GitHub Trending 语言胶囊面板
 */
export function TrendingTabsPanel({groups = TRENDING, initialCount = 12}) {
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
 * 6. 首页门户总容器
 *
 * 纯静态渲染：数据在构建期已解析完毕，SSR 与客户端输出完全一致（无水合前后差异），
 * 不再渲染 docs/intro.md 的原始列表/表格，因此不会出现 FOUC 与重复数据。
 */
export default function HomepagePortal() {
  return (
    <div>
      <HeroBanner />

      <div className="hp-section-head">
        <h2>✨ 常备精选索引</h2>
      </div>
      <FeaturedPicks />

      {ARTICLES.length > 0 && (
        <>
          <div className="hp-section-head">
            <h2>🎯 最新订阅文章</h2>
          </div>
          <ArticleFeedPanel items={ARTICLES} initialCount={10} />
        </>
      )}

      {VIDEOS.length > 0 && (
        <>
          <div className="hp-section-head">
            <h2>📹 精选视频动态</h2>
          </div>
          <VideoGridPanel videos={VIDEOS} initialCount={6} />
        </>
      )}

      {TRENDING.length > 0 && (
        <>
          <div className="hp-section-head">
            <h2>🔥 GitHub Trending 开源风向标</h2>
          </div>
          <TrendingTabsPanel groups={TRENDING} initialCount={12} />
        </>
      )}
    </div>
  );
}
