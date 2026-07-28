"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useReducer, useRef } from "react";

import { Logo } from "@/components/layout/logo";
import { Icon } from "@/components/ui/icon";
import { siteConfig } from "@/config/site";
import { classNames } from "@/lib/utils/class-names";

export const PRIMARY_NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/laporan", label: "Cari Laporan" },
  { href: "/tentang", label: "Tentang" },
  { href: "/privasi", label: "Privasi" },
] as const;

export type MobileMenuAction =
  | { type: "close" | "escape" | "route-change" }
  | { type: "toggle" };

export function mobileMenuReducer(
  isOpen: boolean,
  action: MobileMenuAction,
): boolean {
  if (action.type === "toggle") {
    return !isOpen;
  }

  return false;
}

export function isNavigationItemActive(
  pathname: string,
  href: string,
): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavigationLink({
  href,
  label,
  onNavigate,
  pathname,
}: {
  href: string;
  label: string;
  onNavigate?: () => void;
  pathname: string;
}) {
  const active = isNavigationItemActive(pathname, href);

  return (
    <Link
      {...(active ? { "aria-current": "page" as const } : {})}
      className={classNames("nav-link", active && "nav-link-active")}
      href={href}
      {...(onNavigate ? { onClick: onNavigate } : {})}
    >
      {label}
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [isMenuOpen, dispatch] = useReducer(mobileMenuReducer, false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    dispatch({ type: "route-change" });
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) {
      return;
    }

    mobilePanelRef.current
      ?.querySelector<HTMLElement>("a[href]")
      ?.focus();

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }

      dispatch({ type: "escape" });
      menuButtonRef.current?.focus();
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isMenuOpen]);

  return (
    <header className="site-header">
      <button
        aria-label="Tutup menu navigasi"
        className="mobile-menu-scrim"
        hidden={!isMenuOpen}
        onClick={() => dispatch({ type: "close" })}
        tabIndex={-1}
        type="button"
      />
      <div className="site-container header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {PRIMARY_NAV_ITEMS.map((item) => (
            <NavigationLink
              href={item.href}
              key={item.href}
              label={item.label}
              pathname={pathname}
            />
          ))}
        </nav>
        <a
          className="app-link desktop-app-link"
          href={siteConfig.mobileAppScheme}
        >
          <Icon className="button-icon" name="smartphone" />
          Buka Aplikasi
        </a>
        <button
          aria-controls="mobile-navigation"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="mobile-menu-button"
          onClick={() => dispatch({ type: "toggle" })}
          ref={menuButtonRef}
          type="button"
        >
          <Icon name={isMenuOpen ? "x" : "menu"} />
          <span>{isMenuOpen ? "Tutup" : "Menu"}</span>
        </button>
        <div
          className="mobile-menu-panel"
          hidden={!isMenuOpen}
          id="mobile-navigation"
          ref={mobilePanelRef}
        >
          <nav aria-label="Navigasi seluler">
            {PRIMARY_NAV_ITEMS.map((item) => (
              <NavigationLink
                href={item.href}
                key={item.href}
                label={item.label}
                onNavigate={() => dispatch({ type: "close" })}
                pathname={pathname}
              />
            ))}
            <a
              className="app-link"
              href={siteConfig.mobileAppScheme}
              onClick={() => dispatch({ type: "close" })}
            >
              <Icon className="button-icon" name="smartphone" />
              Buka Aplikasi Cari.In
            </a>
          </nav>
          <p>
            Menemukan petunjuk yang cocok? Lanjutkan dengan aman di aplikasi.
          </p>
        </div>
      </div>
    </header>
  );
}
