import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-20">
      <p className="kicker">404</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        That page is not here.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-ink-soft">
        The films, the podcast, and the writing index are linked below.
      </p>
      <p className="mt-6 flex flex-wrap gap-5 text-sm font-semibold">
        <Link className="text-link" href="/">
          Home
        </Link>
        <Link className="text-link" href="/episodes">
          Episodes
        </Link>
        <Link className="text-link" href="/podcast">
          Podcast
        </Link>
        <Link className="text-link" href="/blog">
          Blog
        </Link>
        <Link className="text-link" href="/tools">
          Tools
        </Link>
        <Link className="text-link" href="/about">
          About
        </Link>
        <Link className="text-link" href="/rate-audit">
          Rate and Bill Audit
        </Link>
      </p>
    </div>
  );
}
