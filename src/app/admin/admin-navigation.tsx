"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef } from "react";
import { Icon, type IconName } from "@/components/icons";

type NavItem = { href: string; label: string; icon: IconName; adminOnly?: boolean };

const sections: { caption: string; items: NavItem[] }[] = [
  {
    caption: "旅行手记",
    items: [
      { href: "/admin", label: "工作台", icon: "grid" },
      { href: "/admin/places", label: "去过的地方", icon: "pin" },
      { href: "/admin/destinations", label: "想去的地方", icon: "heart" },
      { href: "/admin/plans", label: "出行计划", icon: "calendar" },
      { href: "/admin/timeline", label: "独立时间轴", icon: "time" },
    ],
  },
  {
    caption: "空间设置",
    items: [
      { href: "/admin/users", label: "成员与邀请", icon: "people", adminOnly: true },
      { href: "/admin/settings", label: "站点设置", icon: "settings", adminOnly: true },
      { href: "/admin/restore", label: "备份与恢复", icon: "backup", adminOnly: true },
      { href: "/admin/tokens", label: "AI / CLI 授权", icon: "code" },
      { href: "/admin/account", label: "修改密码", icon: "key" },
    ],
  },
];

// 窄屏菜单展开后可按 Escape 收起，切换页面时自动关闭。
export function AdminNavigation({ role }: { role: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <div className="studio-menu" onKeyDown={event => {
      if (open && event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <button type="button" className="menu-toggle" aria-expanded={open} ref={button}
        aria-controls="studio-nav" onClick={() => setOpen(!open)}>
        <Icon name={open ? "close" : "menu"} />菜单
      </button>
      <nav className="admin-nav" aria-label="后台导航" id="studio-nav" data-open={open}>
        {sections.map(section => (
          <div className="admin-nav-group" key={section.caption}>
            <span className="admin-nav-caption">{section.caption}</span>
            {section.items.filter(item => !item.adminOnly || role === "ADMIN").map(({ href, icon, label }) => {
              const active = pathname === href || (href !== "/admin" && pathname.startsWith(href + "/"));
              return (
                <Link href={href} key={href} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)}>
                  <Icon name={icon} /><span>{label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}
