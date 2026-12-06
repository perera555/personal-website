"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { contactPage, expertisePages, profilePages, resourcePages, type PageLink } from "@/lib/navigation";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

// Menus remember the page they were opened on, so they close by themselves after navigating.
function useMenu() {
  const pathname = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  return { pathname, open, toggle: () => setOpenOn(open ? null : pathname), close: () => setOpenOn(null) };
}

function useDismiss(open: boolean, close: () => void, ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onClick = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open, close, ref]);
}

const linkCls = (active: boolean) =>
  `rounded-full px-3 py-1.5 transition-colors hover:bg-accent-soft hover:text-foreground ${active ? "bg-accent-soft text-foreground" : ""}`;

export function DesktopNav() {
  const { pathname, open, toggle, close } = useMenu();
  const ref = useRef<HTMLLIElement>(null);
  const menuId = useId();
  useDismiss(open, close, ref);
  const expertiseActive = expertisePages.some((p) => isActive(pathname, p.href));
  const top: PageLink[] = [profilePages[0], profilePages[1]];
  const after: PageLink[] = [profilePages[2], resourcePages[0], resourcePages[1], resourcePages[2]];
  const short: Record<string, string> = {
    "/about": "About",
    "/experience": "Experience",
    "/education": "Education",
    "/projects": "Projects",
    "/blog": "Blog",
    "/cv": "CV",
  };

  return (
    <nav aria-label="Main" className="hidden lg:block">
      <ul className="flex items-center gap-0.5 text-sm text-muted">
        {top.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={linkCls(isActive(pathname, item.href))}>
              {short[item.href]}
            </Link>
          </li>
        ))}
        <li ref={ref} className="relative">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={toggle}
            className={`flex items-center gap-1 ${linkCls(expertiseActive || open)}`}
          >
            Expertise
            <svg aria-hidden viewBox="0 0 12 12" className={`size-3 transition-transform ${open ? "rotate-180" : ""}`}>
              <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
          {open && (
            <ul
              id={menuId}
              className="absolute left-1/2 mt-3 w-80 -translate-x-1/2 rounded-2xl border border-border bg-surface p-2 shadow-2xl"
            >
              {expertisePages.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(pathname, item.href) ? "page" : undefined}
                    className="block rounded-xl px-3 py-2.5 hover:bg-accent-soft"
                  >
                    <span className="block font-medium text-foreground">{item.label}</span>
                    <span className="block text-xs text-muted">{item.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
        {after.map((item) => (
          <li key={item.href}>
            <Link href={item.href} aria-current={isActive(pathname, item.href) ? "page" : undefined} className={linkCls(isActive(pathname, item.href))}>
              {short[item.href]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function MobileMenu() {
  const { pathname, open, toggle, close } = useMenu();
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();
  useDismiss(open, close, ref);
  const groups = [
    { name: "Profile", items: profilePages },
    { name: "Expertise", items: expertisePages },
    { name: "Work & writing", items: [...resourcePages, contactPage] },
  ];

  return (
    <div ref={ref} className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
        className="flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm shadow-sm"
      >
        <svg aria-hidden viewBox="0 0 16 16" className="size-4">
          {open ? (
            <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          ) : (
            <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </svg>
        Menu
      </button>
      {open && (
        <nav
          id={menuId}
          aria-label="Mobile"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-border bg-background/95 shadow-2xl backdrop-blur-xl"
        >
          <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 sm:grid-cols-3 sm:px-6">
            <Link href="/" className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-accent-soft sm:col-span-3" aria-current={pathname === "/" ? "page" : undefined}>
              Home
            </Link>
            {groups.map((g) => (
              <div key={g.name}>
                <p className="px-3 font-mono text-[11px] uppercase tracking-[0.18em] text-accent">{g.name}</p>
                <ul className="mt-2 space-y-0.5">
                  {g.items.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive(pathname, item.href) ? "page" : undefined}
                        className={`block rounded-xl px-3 py-2.5 text-[15px] hover:bg-accent-soft ${
                          isActive(pathname, item.href) ? "bg-accent-soft font-medium" : ""
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
