"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Bookmark,
  CalendarPlus,
  FolderKanban,
  LayoutDashboard,
  ListFilter,
  Settings,
  Users,
} from "lucide-react";

const ICONS = {
  dashboard: LayoutDashboard,
  events: ListFilter,
  create: CalendarPlus,
  categories: FolderKanban,
  users: Users,
  bookmarks: Bookmark,
  settings: Settings,
};

export function SlidingNav({
  items,
  isItemActive,
  dependencyKey = "",
  className = "",
  itemClassName = "px-3 py-2",
}) {
  const pathname = usePathname();
  const containerRef = useRef(null);
  const [pill, setPill] = useState({ x: 0, y: 0, w: 0, h: 0, visible: false });

  const updatePill = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const activeEl = container.querySelector('[data-active="true"]');
    if (!activeEl) {
      setPill((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    setPill({
      x: activeEl.offsetLeft,
      y: activeEl.offsetTop,
      w: activeEl.offsetWidth,
      h: activeEl.offsetHeight,
      visible: true,
    });
  }, []);

  useEffect(() => {
    updatePill();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(updatePill);
    ro.observe(container);
    return () => ro.disconnect();
  }, [pathname, dependencyKey, updatePill]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <span
        aria-hidden="true"
        style={{
          transform: `translate3d(${pill.x}px, ${pill.y}px, 0)`,
          width: `${pill.w}px`,
          height: `${pill.h}px`,
          opacity: pill.visible ? 1 : 0,
        }}
        className="pointer-events-none absolute left-0 top-0 z-0 rounded-lg bg-[#14111d] shadow-xs transition-[transform,width,height,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)]"
      />
      {items.map((item) => {
        const active = isItemActive
          ? isItemActive(item, pathname)
          : item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon ? ICONS[item.icon] : null;
        return (
          <Link
            key={item.href}
            href={item.href}
            data-active={active ? "true" : "false"}
            aria-current={active ? "page" : undefined}
            className={`relative z-10 inline-flex shrink-0 items-center gap-2 rounded-lg text-sm font-medium transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.97] ${itemClassName} ${
              active
                ? "text-white [&_svg]:text-[#ff8f63]"
                : "text-[#4b5568] hover:bg-[#e4e9f1]/70 hover:text-[#121521] [&_svg]:text-[#4b5568]"
            }`}
          >
            {Icon && <Icon className="h-4 w-4 transition-colors duration-200" aria-hidden="true" />}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

const TOP_NAV_ITEMS = [
  { id: "home", href: "/", label: "Beranda" },
  { id: "explore", href: "/events", label: "Jelajahi Event" },
  { id: "free", href: "/events?type=FREE", label: "Event Gratis" },
  { id: "upcoming", href: "/events?date=upcoming", label: "Akan Datang" },
  { id: "paid", href: "/events?type=PAID", label: "Berbayar" },
];

export function TopNavLinks() {
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type") ?? "";
  const dateParam = searchParams.get("date") ?? "";
  const searchKey = `${typeParam}:${dateParam}`;

  const isTopActive = (item, pathname) => {
    if (item.id === "home") return pathname === "/";
    if (item.id === "free") return pathname === "/events" && typeParam === "FREE" && !dateParam;
    if (item.id === "paid") return pathname === "/events" && typeParam === "PAID" && !dateParam;
    if (item.id === "upcoming") return pathname === "/events" && dateParam === "upcoming" && !typeParam;
    if (item.id === "explore") {
      if (pathname.startsWith("/events/")) return true;
      return pathname === "/events" && typeParam !== "FREE" && typeParam !== "PAID" && dateParam !== "upcoming";
    }
    return false;
  };

  return (
    <nav aria-label="Navigasi utama" className="hidden lg:block">
      <SlidingNav
        items={TOP_NAV_ITEMS}
        isItemActive={isTopActive}
        dependencyKey={searchKey}
        className="flex items-center gap-1"
        itemClassName="px-3 py-1.5"
      />
    </nav>
  );
}

const USER_NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard", exact: true },
  { href: "/bookmarks", label: "Bookmark Saya", icon: "bookmarks", exact: true },
  { href: "/profile", label: "Pengaturan Profil", icon: "settings", exact: true },
];

export function UserWorkspaceNav() {
  return <SlidingNav items={USER_NAV_ITEMS} className="flex items-center gap-1.5" />;
}

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Ringkasan", icon: "dashboard", exact: true },
  { href: "/admin/events", label: "Kelola Event", icon: "events", exact: true },
  { href: "/admin/events/new", label: "Buat Event", icon: "create", exact: true },
  { href: "/admin/categories", label: "Kategori", icon: "categories", exact: true },
  { href: "/admin/users", label: "Pengguna", icon: "users", exact: true },
];

export function AdminSidebarNav() {
  return (
    <SlidingNav
      items={ADMIN_NAV_ITEMS}
      className="flex gap-1.5 overflow-x-auto lg:flex-col lg:overflow-x-visible"
    />
  );
}
