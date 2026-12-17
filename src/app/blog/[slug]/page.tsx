import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { LiteYouTube } from "@/components/lite-youtube";
import { getPost, getPosts } from "@/lib/blog";
import { formatPublishedDate } from "@/lib/format";
import { canonicalUrl } from "@/lib/site-url";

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

  const url = canonicalUrl(`/blog/${post.slug}`);

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: url },
    openGraph: {
      title: post.title,
      description: post.description,
      url,
      type: "article",
      publishedTime: post.date || undefined,
    },
  };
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

  return (
    <article className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <header className="max-w-2xl">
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
    </article>
  );
}
