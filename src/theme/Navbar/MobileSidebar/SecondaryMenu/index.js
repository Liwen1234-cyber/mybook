import React from 'react';
import Link from '@docusaurus/Link';
import {useThemeConfig} from '@docusaurus/theme-common';
import {
  useNavbarMobileSidebar,
  useNavbarSecondaryMenu,
} from '@docusaurus/theme-common/internal';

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
  const isPrimaryMenuEmpty = useThemeConfig().navbar.items.length === 0;
  const secondaryMenu = useNavbarSecondaryMenu();
  const {content} = secondaryMenu;
  const mobileSidebar = useNavbarMobileSidebar();
  const close = () => mobileSidebar.toggle();

  if (!content) {
    return null;
  }

  return (
    <>
      {!isPrimaryMenuEmpty && (
        <SecondaryMenuBackButton onClick={() => secondaryMenu.hide()} />
      )}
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
      {content}
    </>
  );
}
