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
  // CI 中严格（任意坏链即失败，保证线上质量）；本地放宽到 warn，避免一次 typo 卡住整个构建
  onBrokenLinks: process.env.CI ? 'throw' : 'warn',
  onBrokenMarkdownLinks: process.env.CI ? 'throw' : 'warn',
  favicon: 'img/favicon.ico',
  organizationName: 'Liwen1234-cyber',
  deploymentBranch: 'gh-pages',
  projectName: 'mybook',
  trailingSlash: true,

  markdown: {
    format: 'detect',
    mermaid: true,
    preprocessor: ({filePath, fileContent}) => {
      return fileContent.replaceAll('{{MY_VAR}}', 'MY_VALUE');
    },
  },

  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'google-site-verification',
        content: '1FUPX6Qo4y3ecU623ShEurhgnjhSTjK49rRMhEDlzFA',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'algolia-site-verification',
        content: '6DC1D1D2C8583DD1',
      },
    },
    // Twitter Card 配置
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:site',
        content: '@coisini_dev',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:creator',
        content: '@coisini_dev',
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
      }),
    },
  ],
  themeConfig: {
    metadata: [{
      name: 'description',
      content: 'Coisini 个人知识库 - 涵盖 AI/LLM 技术学习、数学基础、读书笔记、编程教程与个人思考的综合性技术文档站点'
    }, {
      name: 'keywords',
      content: 'AI, LLM, GPT, Transformer, 深度学习, 机器学习, Python, 编程, 技术博客, 知识库, 学习笔记'
    }],
    image: 'img/social-card.png',
    algolia: {
      appId: 'AH4UO4O2XR',
      apiKey: '9dd75ec821ec2b17df2032dcd16a6a78',
      indexName: 'Documentation Website',
      contextualSearch: true,
    },
    colorMode: {
      respectPrefersColorScheme: true,
    },
    prism: {
      theme: themes.oneLight,
      darkTheme: themes.oneDark,
      additionalLanguages: [
        'java', 'python', 'cpp', 'c', 'csharp',
        'bash', 'shell-session', 'sql', 'json', 'yaml', 'toml',
        'docker', 'nginx', 'php', 'kotlin', 'go', 'rust', 'latex',
      ],
    },
    navbar: {
      title: 'Coisini',
      logo: {
        alt: 'Coisini 知识库',
        src: 'img/logo.svg',
      },
      items: [
        { to: '/llm-notebooks/', label: 'LLM 笔记', position: 'left' },
        { to: '/study/', label: '学习', position: 'left' },
        { to: '/coder/', label: '码农', position: 'left' },
        { to: '/math/', label: '数学', position: 'left' },
        {
          type: 'dropdown',
          label: '更多专栏',
          position: 'left',
          items: [
            { to: '/reading-notes/', label: '📚 读书笔记' },
            { to: '/share/', label: '✨ 分享与指南' },
            { to: '/thinking/', label: '💡 思考' },
            { to: '/weekly/', label: '🗓️ 周报' },
            { to: '/mao/', label: '📖 毛选' },
          ],
        },
        {
          to: '/graph',
          label: '知识图谱',
          position: 'right',
          className: 'navbar-link-priority',
        },
        {
          href: 'https://minddiy.top',
          label: '主站',
          position: 'right',
          className: 'navbar-link-priority',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: '核心技术专栏',
          items: [
            { label: 'LLM 实战手记', to: '/llm-notebooks/' },
            { label: 'AI 与生成模型', to: '/study/' },
            { label: '计算机与算法体系', to: '/coder/' },
            { label: '数学基础与优化', to: '/math/' },
          ],
        },
        {
          title: '人文与探索',
          items: [
            { label: '读书笔记', to: '/reading-notes/' },
            { label: '高性价比人生与分享', to: '/share/' },
            { label: '全局知识图谱', to: '/graph/' },
          ],
        },
        {
          title: '链接',
          items: [
            { label: '个人主站 minddiy.top', href: 'https://minddiy.top' },
            { label: 'GitHub', href: 'https://github.com/Liwen1234-cyber' },
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Coisini · Built with Docusaurus`,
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
          changefreq: 'weekly',
          priority: 0.7,
          ignorePatterns: ['/tags/**', '/search/**', '/**/images/**', '/archived/**'],
          filename: 'sitemap.xml',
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
  themes: ['@docusaurus/theme-mermaid'],
  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: require('./redirects.json'),
      },
    ],
    function () {
      return {
        name: 'webpack-polyfill',
        configureWebpack() {
          return {
            resolve: {
              fallback: {
                process: require.resolve('process/browser'),
              },
            },
          };
        },
      };
    },
  ],
  stylesheets: [
    {
      href: '/katex/katex.min.css',
      type: 'text/css',
    },
  ],
};