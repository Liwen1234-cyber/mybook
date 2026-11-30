import React from 'react';
import Content from '@theme-original/DocItem/Content';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import HomepagePortal from '@site/src/components/HomepagePortal';

/**
 * 仅在知识库根首页 (`/`, 即 docs/intro.md) 启用门户化视图；
 * 其余 660+ 篇普通文档 100% 保持原生的 DocItem/Content 渲染逻辑。
 *
 * 首页分支直接跳过 <Content/>：intro.md 的 Markdown 原始列表/表格不再进入 HTML，
 * 既消除了首屏「旧版列表 → 卡片」的闪变，也让页面体积不再翻倍。
 * 门户数据由 scripts/build-homepage-data.js 在构建期从 docs/intro.md 解析生成。
 */
export default function DocItemContentWrapper(props) {
  const {pathname} = useLocation();
  const homePath = useBaseUrl('/');

  const normalize = (p) => (p.length > 1 && p.endsWith('/') ? p.slice(0, -1) : p);

  if (normalize(pathname) === normalize(homePath)) {
    return <HomepagePortal />;
  }

  return <Content {...props} />;
}
