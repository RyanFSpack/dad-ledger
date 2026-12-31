import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { LiteYouTube } from "@/components/lite-youtube";
import { SpacexSeriesLinks } from "@/components/spacex-series-links";
import { companionVideoByPostSlug } from "@/data/companions";
import { isSpacexSeriesPost } from "@/data/spacex-series-links";
import { blogPostFaqs } from "@/data/page-faqs";
import { getPost, getPosts } from "@/lib/blog";
import { formatPublishedDate } from "@/lib/format";
import { pageMeta } from "@/lib/metadata";
import {
  blogPostImageUrl,
  blogPostingSchema,
  breadcrumbSchema,
  faqPageSchema,
} from "@/lib/schema";

type MdNode = {
  type: string;
  tagName?: string;
  name?: string;
  properties?: { className?: string[] };
  children?: MdNode[];
};

function rehypeWrapTables() {
  return (tree: MdNode) => {
    wrapTables(tree);
  };
}

function wrapTables(node: MdNode) {
  if (!node.children) {
    return;
  }

  node.children = node.children.map((child) => {
    wrapTables(child);
    if (child.type === "mdxJsxFlowElement" && child.name === "table") {
      return {
        type: "element",
        tagName: "div",
        properties: { className: ["blog-table-scroll"] },
        children: [child],
      };
    }
    return child;
  });
}

const mdxComponents = {
  LiteYouTube,
};

export const dynamicParams = false;

export function generateStaticParams() {
  return getPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) {
    return { title: "Not found" };
  }

  return pageMeta({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`,
    type: "article",
    publishedTime: post.date || undefined,
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) {
    notFound();
  }

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.title, path: `/blog/${post.slug}` },
  ];
  const faqs = blogPostFaqs[post.slug] ?? [];
  const faqsAlreadyInBody =
    faqs.length > 0 && faqs.every((faq) => post.content.includes(faq.question));
  const companionVideoId = companionVideoByPostSlug[post.slug];

  return (
    <article className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd
        data={blogPostingSchema({
          title: post.title,
          description: post.description,
          path: `/blog/${post.slug}`,
          datePublished: post.date || undefined,
          image: blogPostImageUrl(post),
        })}
      />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      {faqs.length > 0 ? <JsonLd data={faqPageSchema(faqs)} /> : null}

      <Breadcrumbs items={crumbs} />
      <header className="mt-6 max-w-2xl">
        <p className="kicker">Blog</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        {post.date ? (
          <p className="mt-4 text-ink-soft">
            <time dateTime={post.date}>{formatPublishedDate(post.date)}</time>
          </p>
        ) : null}
      </header>
      {isSpacexSeriesPost(post.slug) ? (
        <SpacexSeriesLinks currentPath={`/blog/${post.slug}`} />
      ) : null}
      <div className="prose mt-8 text-lg leading-relaxed">
        <MDXRemote
          source={post.content}
          components={mdxComponents}
          options={{
            blockJS: false,
            blockDangerousJS: true,
            mdxOptions: {
              rehypePlugins: [rehypeWrapTables],
            },
          }}
        />
      </div>

      {faqs.length > 0 && !faqsAlreadyInBody ? <FaqSection faqs={faqs} /> : null}

      <aside className="mt-12 max-w-2xl rounded-2xl border border-line bg-white p-6">
        <h2 className="text-xl font-semibold tracking-tight">Keep going</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {companionVideoId ? (
            <li>
              <Link
                className="text-link font-semibold"
                href={`/episodes/${companionVideoId}`}
              >
                Open the matching episode page
              </Link>
            </li>
          ) : null}
          <li>
            <Link className="text-link font-semibold" href="/blog">
              All Dad Ledger essays
            </Link>
          </li>
          <li>
            <Link className="text-link font-semibold" href="/rate-audit">
              Free Rate and Bill Audit
            </Link>
          </li>
        </ul>
      </aside>
    </article>
  );
}
