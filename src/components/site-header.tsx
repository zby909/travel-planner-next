"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Icon, JournalBrand } from "./icons";

// 浏览器前进、后退及同页锚点跳转时同步导航。
function subscribeToLocation(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  };
}

// 公开页面共用导航，心愿单和地图可直接跳到对应章节。
export function SiteHeader({ brandName, brandSubtitle }: { brandName: string; brandSubtitle: string }) {
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribeToLocation, () => location.hash, () => "");
  const inWishes = pathname.startsWith("/destinations/") || (pathname === "/" && hash === "#destinations");
  const inMap = pathname === "/visited" && hash === "#footprint-map";
  const inPlaces = pathname.startsWith("/visited") && !inMap;

  return <header className="topbar">
    <div className="page-width topbar-inner">
      <Link className="brand" href="/" aria-label={`${brandName}，返回首页`}>
        <JournalBrand name={brandName} subtitle={brandSubtitle} />
      </Link>
      <nav className="top-nav" aria-label="主要导航">
        {pathname === "/" ? <a className="home-link" href="#top" aria-current={!inWishes ? "page" : undefined}>首页</a>
          : <Link className="home-link" href="/">首页</Link>}
        {pathname === "/visited" ? <>
          <a href="#top" aria-current={inPlaces ? "page" : undefined}>足迹</a>
          <a href="#footprint-map" aria-current={inMap ? "location" : undefined}>地图</a>
        </> : <>
          <Link href="/visited" aria-current={inPlaces ? "page" : undefined}>足迹</Link>
          <Link href="/visited#footprint-map">地图</Link>
        </>}
        {pathname === "/" ? <a href="#destinations" aria-current={inWishes ? "location" : undefined}>心愿单</a>
          : <Link href="/#destinations" aria-current={inWishes ? "page" : undefined}>心愿单</Link>}
      </nav>
      <Link className="studio-link" href="/admin"><Icon name="pen" size={16} />编辑室</Link>
    </div>
  </header>;
}

// 提供长页面返回入口。
export function SiteFooter({ name }: { name: string }) {
  return (
    <footer className="page-width site-footer">
      <Link href="/"><Icon name="book" />{name}</Link>
      <a href="#top">回到页首<Icon name="up" size={16} /></a>
    </footer>
  );
}
