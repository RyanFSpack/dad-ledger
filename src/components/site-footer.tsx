import Link from "next/link";
import { site } from "@/lib/site";

const links = [
  { href: "/episodes", label: "Episodes" },
  { href: "/podcast", label: "Podcast" },
  { href: "/blog", label: "Blog" },
  { href: "/tools", label: "Tools" },
  {
    href: "/tools/savings-yield-gap-calculator",
    label: "Savings yield gap",
  },
  {
    href: "/spacex-shares-trump-accounts",
    label: "SpaceX shares dates",
  },
  { href: "/rate-audit", label: "Rate and Bill Audit" },
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <p className="text-lg font-semibold tracking-tight">{site.name}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
            {site.tagline} {site.motto} Hosted by {site.host} on YouTube{" "}
            {site.handle}.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm sm:items-end">
          {links.map((link) => (
            <Link key={link.href} className="text-link w-fit" href={link.href}>
              {link.label}
            </Link>
          ))}
          <a
            className="text-link w-fit"
            href={site.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <a
            className="text-link w-fit"
            href={site.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Spotify
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-4 text-xs leading-relaxed text-ink-soft">
          Conversations about markets and money are for education. They are not
          financial, tax, or investment advice. © {year} {site.name}.
        </p>
      </div>
    </footer>
  );
}
