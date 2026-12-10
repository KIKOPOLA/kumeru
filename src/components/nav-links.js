"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function TopNavLinks() {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Beranda", match: (p) => p === "/" },
    { href: "/events", label: "Jelajahi Event", match: (p) => p.startsWith("/events") },
  ];

  return (
    <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
      {items.map((item) => {
        const active = item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-[#14111d] text-white"
                : "text-[#524e5e] hover:bg-[#f2f0ea] hover:text-[#14111d]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function WorkspaceNavLink({ href, exact = false, children }) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        active
          ? "bg-[#14111d] text-white [&_svg]:text-[#ff8f63]"
          : "text-[#14111d] hover:bg-[#f2f0ea] [&_svg]:text-[#524e5e]"
      }`}
    >
      {children}
    </Link>
  );
}
