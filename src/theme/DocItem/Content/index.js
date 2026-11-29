import React from 'react';
import Content from '@theme-original/DocItem/Content';
import {useLocation} from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';
import HomepagePortal from '@site/src/components/HomepagePortal';

/**
 * 仅在知识库根首页 (`/`, 即 docs/intro.md) 启用门户化增强视图；
 * 其余 660+ 篇普通文档 100% 保持原生的 DocItem/Content 渲染逻辑。
 */
export default function DocItemContentWrapper(props) {
  const {pathname} = useLocation();
  const homePath = useBaseUrl('/');

  const normPath =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;
  const normHome =
    homePath.length > 1 && homePath.endsWith('/')
      ? homePath.slice(0, -1)
      : homePath;

  if (normPath === normHome) {
    return (
      <HomepagePortal>
        <Content {...props} />
      </HomepagePortal>
    );
  }

  return <Content {...props} />;
}
