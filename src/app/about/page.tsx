import type { Metadata } from "next";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "About",
  description: `${site.host} is a dad and the host of ${site.name} on YouTube (${site.handle}).`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <p className="kicker">About</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        About
      </h1>

      <aside className="note mt-8 max-w-2xl" aria-label="Note for Ryan">
        <p className="kicker">TODO for Ryan</p>
        <p className="mt-2 text-ink-soft">
          Replace this placeholder with your own story. The lines below use
          only the public facts already set for the site.
        </p>
      </aside>

      <div className="mt-8 max-w-2xl space-y-5 text-lg leading-relaxed">
        <p>
          {`${site.host} is a dad and the host of ${site.name} on YouTube (${site.handle}).`}
        </p>
        <p>
          {site.name} explains money for dads: faith, family, fatherhood, and
          the household decisions that come with them. {site.motto}
        </p>
        <p>
          The films are on{" "}
          <a
            className="text-link font-semibold"
            href={site.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          . The longer conversations are on the{" "}
          <a
            className="text-link font-semibold"
            href={site.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            podcast
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          .
        </p>
      </div>
    </div>
  );
}
