"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

const links = [
  { href: "/episodes", label: "Episodes" },
  { href: "/podcast", label: "Podcast" },
  { href: "/blog", label: "Blog" },
  { href: "/tools", label: "Tools" },
  { href: "/about", label: "About" },
  { href: "/rate-audit", label: "Free audit" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();

  const isHome = pathname === "/";

  return (
    <header
      className={
        isHome
          ? "site-header-home"
          : "border-b border-line bg-paper/90 backdrop-blur"
      }
    >
      <div className="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-5 py-3 sm:flex sm:gap-6 sm:py-4">
        <Link
          href="/"
          className={`text-lg font-semibold tracking-tight ${
            isHome ? "text-[#FAF8F5]" : ""
          }`}
          aria-current={pathname === "/" ? "page" : undefined}
        >
          The Dad Ledger
        </Link>
        <nav
          aria-label="Primary"
          className="col-span-2 flex flex-wrap gap-x-5 gap-y-2 sm:order-2"
        >
          {links.map((link) => {
            const current =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current ? "page" : undefined}
                className={`text-sm font-semibold ${
                  isHome
                    ? current
                      ? "text-[#D4AF37]"
                      : "text-[#FAF8F5] hover:text-[#D4AF37]"
                    : current
                      ? "text-accent"
                      : "text-ink-soft hover:text-ink"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <a
          className="button button-primary col-start-2 row-start-1 justify-self-end px-3 sm:order-3 sm:ml-auto sm:px-4"
          href={site.subscribeUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Subscribe
          <span className="sr-only"> on YouTube (opens in a new tab)</span>
        </a>
      </div>
    </header>
  );
}
