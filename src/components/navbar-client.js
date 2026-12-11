"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, ChevronDown, LayoutDashboard, LogOut, Menu, Settings, Shield, X } from "lucide-react";
import { logoutAction } from "@/actions/auth-actions";

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function NavbarUserSlot({ user }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onPointerDown(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function onKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="flex items-center gap-2">
      <div className="hidden lg:flex items-center gap-2">
        {user ? (
          <>
            <Link
              href="/bookmarks"
              className="btn-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#dbd6c9] bg-white px-3 text-sm font-medium text-[#14111d] transition-colors hover:border-[#9e9788] hover:bg-[#e4e9f1]"
            >
              <Bookmark className="h-3.5 w-3.5 text-[#d94e16]" aria-hidden="true" />
              Bookmark
            </Link>

            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-2 rounded-lg border bg-white pl-1.5 pr-2.5 text-sm font-medium text-[#14111d] ${
                  menuOpen
                    ? "border-[#14111d] ring-3 ring-[#d94e16]/13"
                    : "border-[#dbd6c9] hover:border-[#9e9788]"
                }`}
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#14111d] text-[11px] font-bold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="max-w-28 truncate">{user.name}</span>
                {user.role === "ADMIN" && (
                  <span className="rounded bg-[#f4f1fe] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#4d29cc]">
                    ADMIN
                  </span>
                )}
                <ChevronDown
                  aria-hidden="true"
                  className={`h-3.5 w-3.5 text-[#524e5e] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    menuOpen ? "rotate-180 text-[#14111d]" : ""
                  }`}
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="animate-popover absolute right-0 z-50 mt-2 w-60 rounded-xl border border-[#dbd6c9] bg-white p-1.5 shadow-[0_14px_32px_-8px_rgba(20,17,29,0.16)]"
                >
                  <div className="border-b border-[#efede6] px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-[#14111d]">{user.name}</p>
                    <p className="truncate text-xs text-[#6d6978]">{user.email}</p>
                  </div>

                  <div className="py-1">
                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#4d29cc] transition-colors hover:bg-[#f4f1fe]"
                      >
                        <Shield className="h-4 w-4" aria-hidden="true" />
                        Panel Admin
                      </Link>
                    )}
                    <Link
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] transition-colors hover:bg-[#e4e9f1]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#524e5e]" aria-hidden="true" />
                      Dashboard Saya
                    </Link>
                    <Link
                      href="/bookmarks"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] transition-colors hover:bg-[#e4e9f1]"
                    >
                      <Bookmark className="h-4 w-4 text-[#524e5e]" aria-hidden="true" />
                      Bookmark Saya
                    </Link>
                    <Link
                      href="/profile"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] transition-colors hover:bg-[#e4e9f1]"
                    >
                      <Settings className="h-4 w-4 text-[#524e5e]" aria-hidden="true" />
                      Pengaturan Profil
                    </Link>
                  </div>

                  <form action={logoutAction} className="border-t border-[#efede6] pt-1">
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#c62828] hover:bg-[#fff2f2]"
                    >
                      <LogOut className="h-4 w-4" aria-hidden="true" />
                      Keluar dari Akun
                    </button>
                  </form>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link
              href="/login"
              className="btn-press inline-flex h-9 items-center rounded-lg px-3.5 text-sm font-medium text-[#14111d] transition-colors hover:bg-[#e4e9f1]"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="btn-press inline-flex h-9 items-center rounded-lg bg-[#d94e16] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#bd400e]"
            >
              Daftar Akun
            </Link>
          </>
        )}
      </div>

      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        onClick={() => setMobileOpen((prev) => !prev)}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#b9c2d0] bg-white text-[#14111d] hover:bg-[#e4e9f1] lg:hidden"
      >
        {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      {mobileOpen && (
        <div className="animate-popover absolute left-0 right-0 top-16 border-b border-[#d5dbe5] bg-white px-4 py-4 shadow-[0_14px_28px_-8px_rgba(20,17,29,0.12)] lg:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
            >
              Beranda
            </Link>
            <Link
              href="/events"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
            >
              Jelajahi Event
            </Link>
            <Link
              href="/events?type=FREE"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
            >
              Event Gratis
            </Link>
            <Link
              href="/events?date=upcoming"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
            >
              Akan Datang
            </Link>
            <Link
              href="/events?type=PAID"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
            >
              Berbayar
            </Link>
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
                >
                  <LayoutDashboard className="h-4 w-4 text-[#524e5e]" />
                  Dashboard ({user.name})
                </Link>
                <Link
                  href="/bookmarks"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
                >
                  <Bookmark className="h-4 w-4 text-[#524e5e]" />
                  Bookmark Saya
                </Link>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#14111d] hover:bg-[#e4e9f1]"
                >
                  <Settings className="h-4 w-4 text-[#524e5e]" />
                  Pengaturan Profil
                </Link>
                {user.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center gap-2.5 rounded-lg bg-[#f4f1fe] px-3 py-2 text-sm font-medium text-[#4d29cc]"
                  >
                    <Shield className="h-4 w-4" />
                    Panel Admin
                  </Link>
                )}
                <form action={logoutAction} className="mt-2 border-t border-[#d5dbe5] pt-2">
                  <button
                    type="submit"
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#c62828] hover:bg-[#fff2f2]"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </form>
              </>
            ) : (
              <div className="mt-2 flex items-center gap-2 border-t border-[#d5dbe5] pt-3">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg border border-[#b9c2d0] py-2 text-center text-sm font-medium text-[#14111d]"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-lg bg-[#d94e16] py-2 text-center text-sm font-semibold text-white"
                >
                  Daftar Akun
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
