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
  deploymentBranch: 'gh-pages',
  projectName: 'mybook',
  trailingSlash: true,

  // SEO 优化：添加全局描述
  themeConfig: {
    metadata: [{
      name: 'description',
      content: 'Coisini 个人知识库 - 涵盖 AI/LLM 技术学习、数学基础、读书笔记、编程教程与个人思考的综合性技术文档站点'
    }, {
      name: 'keywords',
      content: 'AI, LLM, GPT, Transformer, 深度学习, 机器学习, Python, 编程, 技术博客, 知识库, 学习笔记'
    }],

    // Open Graph 社交分享优化
    image: 'img/logo.svg',
    ogImage: 'img/full_logo_white.svg',

    // Twitter Card 配置
    twitterImage: 'img/full_logo_white.svg',
  },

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
        potentialAction: {
          '@type': 'SearchAction',
          target: 'https://doc.minddiy.top/search?q={search_term_string}',
          'query-input': 'required name=search_term_string',
        },
      }),
    },
  ],
  themeConfig: {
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
  themes: [
    '@docusaurus/theme-mermaid',
  ],
  plugins: [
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
    [
      '@datalayer/jupyter-docusaurus-plugin',
      {
        jupyterLite: {
          enabled: true,
          version: '0.1.0-alpha.14',
        },
        jupyterLab: {
          enabled: false,
        },
      },
    ],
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