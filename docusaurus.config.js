import { themes } from 'prism-react-renderer'
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

module.exports = {
  i18n: {
    defaultLocale: 'zh-CN',
    locales: ['zh-CN'],
  },
  title: 'Coisini',
  tagline: '个人知识库 - 技术学习、读书笔记与思考',
  url: 'https://doc.minddiy.top',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  onBrokenMarkdownLinks: 'throw',
  favicon: 'img/favicon.ico',
  organizationName: 'Liwen1234-cyber',
  deploymentBranch: 'gh-pages', // 部署的分支，默认 gh-pages
  projectName: 'mybook',
  trailingSlash: true,
  markdown: {
    format: 'detect',
    mermaid: true,
    preprocessor: ({filePath, fileContent}) => {
      return fileContent.replaceAll('{{MY_VAR}}', 'MY_VALUE');
    },
  },
  metadata: [
    { name: 'description', content: 'Coisini 的个人知识库，涵盖技术学习、读书笔记、数学、编程与哲学思考' },
    { name: 'keywords', content: '知识库, 技术博客, 读书笔记, 编程, AI, 深度学习, 数学, Coisini' },
    { name: 'author', content: 'Coisini' },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: 'zh_CN' },
    { property: 'og:site_name', content: 'Coisini 知识库' },
    { property: 'og:image', content: 'https://doc.minddiy.top/img/logo.svg' },
    { name: 'twitter:card', content: 'summary' },
  ],

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'google-site-verification',
        content: '1FUPX6Qo4y3ecU623ShEurhgnjhSTjK49rRMhEDlzFA',
      },
    },
    {
      tagName: 'script',
      attributes: { type: 'application/ld+json' },
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'Coisini 知识库',
        url: 'https://doc.minddiy.top',
        description: '个人知识库，涵盖技术学习、读书笔记、数学与哲学思考',
        author: {
          '@type': 'Person',
          name: 'Coisini',
          url: 'https://minddiy.top',
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://doc.minddiy.top/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      }),
    },
  ],
  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    prism: {
      theme: themes.oneLight,
      darkTheme: themes.oneDark,
      additionalLanguages: ['java', 'python', 'cpp'],
    },
    navbar: {
      title: 'Coisini',
      logo: {
        alt: 'Coisini 知识库',
        src: 'img/logo.svg',
      },
      items: [
        {
          href: 'https://minddiy.top',
          label: 'Main site',
          position: 'right',
        },
      ],
    },
    mermaid: {
      theme: { light: 'neutral', dark: 'forest' },
    },
  },
  presets: [
    [
      '@docusaurus/preset-classic',
      {
        sitemap: {
          changefreq: 'daily',
          priority: 0.5,
          ignorePatterns: ['/tags/**', '/search/**'],
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        docs: {
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          remarkPlugins: [remarkMath],
          rehypePlugins: [[rehypeKatex, {
            strict: false,
            trust: true,
            output: 'html'
          }]],
          showLastUpdateTime: true,
        },
      },
    ],
  ],
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      /** @type {import("@easyops-cn/docusaurus-search-local").PluginOptions} */
      ({
        hashed: true,
        language: ['en', 'zh'],
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
        docsRouteBasePath: '/',
        searchResultLimits: 10,              // 搜索结果数量
        searchResultContextMaxLength: 60,    // 结果上下文长度（中文建议稍长）
        indexDocs: true,                     // 确保索引文档
        indexPages: true,                    // 索引自定义页面
        // ✅ 新增：排除不需要搜索的路径
        ignoreFiles: [/node_modules/],
      }),
    ],
    '@docusaurus/theme-mermaid',
  ],
  stylesheets: [
    {
      href: '/katex/katex.min.css',
      type: 'text/css',
    },
  ],
  scripts: [
    {
      src: '/js/matomo.js',
      async: true,
      defer: true,
    },
  ],
};
