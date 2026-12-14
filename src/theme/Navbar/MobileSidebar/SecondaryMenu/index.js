import React from 'react';
import Link from '@docusaurus/Link';
import {useThemeConfig} from '@docusaurus/theme-common';
import {
  useNavbarMobileSidebar,
  useNavbarSecondaryMenu,
} from '@docusaurus/theme-common/internal';
import NavbarItem from '@theme/NavbarItem';

function useShouldRenderQuickLinks() {
  const {content} = useNavbarSecondaryMenu();
  const {shown: mobileSidebarShown} = useNavbarMobileSidebar();

  // 首页没有文档侧栏 filler：抽屉会默认滑到空白的 secondary 面板。
  // 此时补一段占位内容把面板拉回来，用户就能看到主菜单和快捷入口。
  return !content && mobileSidebarShown;
}

function SecondaryMenuBackButton(props) {
  return (
    <button {...props} type="button" className="clean-btn navbar-sidebar__back">
      ← 返回主菜单
    </button>
  );
}

/**
 * 手机端打开汉堡菜单时默认进入文档侧栏（secondary），
 * 原先「知识图谱 / 主站」藏在主菜单里需要再点返回才能看到。
 * 这里把快捷入口钉在侧栏顶部，并保留返回主菜单。
 */
export default function NavbarMobileSidebarSecondaryMenu() {
  const navbarItems = useThemeConfig().navbar.items;
  const isPrimaryMenuEmpty = navbarItems.length === 0;
  const secondaryMenu = useNavbarSecondaryMenu();
  const {content} = secondaryMenu;
  const mobileSidebar = useNavbarMobileSidebar();
  const close = () => mobileSidebar.toggle();
  const showQuickLinksFallback = useShouldRenderQuickLinks();

  if (!content && !showQuickLinksFallback) {
    return null;
  }

  const quickLinks = (
    <ul className="menu__list mobile-quick-links">
      <li className="menu__list-item">
        <Link className="menu__link mobile-quick-link" to="/graph" onClick={close}>
          知识图谱
        </Link>
      </li>
      <li className="menu__list-item">
        <a
          className="menu__link mobile-quick-link"
          href="https://minddiy.top"
          target="_blank"
          rel="noopener noreferrer"
          onClick={close}>
          主站
        </a>
      </li>
    </ul>
  );

  if (showQuickLinksFallback) {
    return (
      <div className="navbar-sidebar__quick-links-fallback">
        {quickLinks}
        <ul className="menu__list">
          {navbarItems.map((item, index) => (
            <NavbarItem mobile {...item} onClick={close} key={index} />
          ))}
        </ul>
      </div>
    );
  }

  return (
    <>
      {!isPrimaryMenuEmpty && (
        <SecondaryMenuBackButton onClick={() => secondaryMenu.hide()} />
      )}
      {quickLinks}
      {content}
    </>
  );
}
