import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { blogFaqs } from "@/data/page-faqs";
import { getPosts } from "@/lib/blog";
import { formatPublishedDate } from "@/lib/format";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema, faqPageSchema, webPageSchema } from "@/lib/schema";
import { site } from "@/lib/site";

const BLOG_TITLE = "Dad Ledger Blog: Household Money Essays for Fathers";
const BLOG_DESCRIPTION =
  "Reference essays from The Dad Ledger on money, markets, SpaceX shares, and the household, with the dates, numbers, and sources behind each episode.";

export const metadata: Metadata = pageMeta({
  title: BLOG_TITLE,
  description: BLOG_DESCRIPTION,
  path: "/blog",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
];

export default function BlogPage() {
  const posts = getPosts();

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd
        data={webPageSchema({
          name: BLOG_TITLE,
          description: BLOG_DESCRIPTION,
          path: "/blog",
          type: "CollectionPage",
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(blogFaqs)} />

      <Breadcrumbs items={crumbs} />
      <div className="mt-6">
        <PageIntro
          kicker="Writing"
          title="Blog"
          lede={
            posts.length > 0
              ? "Reference essays from The Dad Ledger, with the dates, numbers, and sources behind the episodes."
              : "Essays from The Dad Ledger will be listed here. The films and the podcast are already up."
          }
        />
      </div>
      <AeoSummary
        answer="The Dad Ledger blog holds reference essays for dads. Each essay collects the dates, numbers, and primary sources behind a recent episode, in plain language. The writing is educational. Compounding examples are illustrative math, not predictions or personal financial advice."
        takeaways={[
          "Open an essay for the written companion to a recent film.",
          "Each companion post links back to its episode page.",
          "Household leaks are covered by the free Rate and Bill Audit.",
        ]}
      />
      <aside className="note mt-10 max-w-2xl rounded-r-xl">
        <p className="kicker">Parent guide</p>
        <p className="mt-2 text-lg font-semibold tracking-tight">
          <Link className="text-link" href="/spacex-shares-trump-accounts">
            SpaceX Shares in Trump Accounts: Dates &amp; What Parents Need to
            Know
          </Link>
        </p>
        <p className="mt-2 text-ink-soft">
          Confirmed dates, what landed on December 21, 2026, and what to check
          if the shares are not in the account yet.
        </p>
      </aside>
      {posts.length > 0 ? (
        <ul className="mt-12 divide-y divide-line border-y border-line">
          {posts.map((post) => (
            <li key={post.slug} className="py-6">
              {post.date ? (
                <p className="kicker">
                  <time dateTime={post.date}>{formatPublishedDate(post.date)}</time>
                </p>
              ) : null}
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                <Link className="text-link" href={`/blog/${post.slug}`}>
                  {post.title}
                </Link>
              </h2>
              {post.description ? (
                <p className="mt-2 max-w-2xl text-ink-soft">{post.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-12 max-w-xl rounded-2xl border border-dashed border-line bg-white px-6 py-10">
          <h2 className="text-2xl font-semibold tracking-tight">No essays yet</h2>
          <p className="mt-3 text-ink-soft">
            New writing will show up in this space. Until then, the films are
            on YouTube.
          </p>
          <p className="mt-5">
            <a
              className="text-link text-sm font-semibold"
              href={site.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch on YouTube
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      )}
      <FaqSection faqs={blogFaqs} />
    </div>
  );
}
