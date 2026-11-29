import React from 'react';
import Footer from '@theme-original/DocItem/Footer';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * 在门户首页隐藏文档底部的 "最后更新于..." 元信息行，保持门户感干净利落；
 * 其他普通知识库笔记继续正常显示最后更新时间与标签。
 */
export default function FooterWrapper(props) {
  const {metadata} = useDoc();
  const homePermalink = useBaseUrl('/');
  const isHomeDoc =
    metadata?.id === 'intro' || metadata?.permalink === homePermalink;

  if (isHomeDoc) {
    return null;
  }

  return <Footer {...props} />;
}
