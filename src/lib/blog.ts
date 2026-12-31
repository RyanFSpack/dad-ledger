import fs from "node:fs";
import path from "node:path";
import { excerpt, plainText } from "@/lib/text";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  youtubeId?: string;
  content: string;
};

function readFrontmatter(source: string): { data: Record<string, string>; content: string } {
  const normalized = source.replace(/^\uFEFF/, "");
  if (!normalized.startsWith("---")) {
    return { data: {}, content: normalized };
  }

  const end = normalized.indexOf("\n---", 3);
  if (end === -1) {
    return { data: {}, content: normalized };
  }

  const block = normalized.slice(3, end).trim();
  const content = normalized.slice(end + 4).replace(/^\r?\n/, "");
  const data: Record<string, string> = {};

  for (const line of block.split(/\r?\n/)) {
    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line.trim());
    if (!match) {
      continue;
    }
    data[match[1]] = match[2].trim().replace(/^['"]|['"]$/g, "");
  }

  return { data, content };
}

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function readPostFile(fileName: string): BlogPost | null {
  const extension = path.extname(fileName);
  if (extension !== ".md" && extension !== ".mdx") {
    return null;
  }

  const slug = fileName.slice(0, -extension.length);
  if (!SLUG.test(slug)) {
    return null;
  }

  const raw = fs.readFileSync(path.join(BLOG_DIR, fileName), "utf8");
  const { data, content } = readFrontmatter(raw);
  const body = content.trim();
  const title = data.title || titleFromSlug(slug);
  const description = data.description || excerpt(plainText(body), 160);

  const youtubeId = data.youtubeId?.trim();

  return {
    slug,
    title,
    description,
    date: data.date || "",
    ...(youtubeId ? { youtubeId } : {}),
    content: body,
  };
}

export function getPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) {
    return [];
  }

  return fs
    .readdirSync(BLOG_DIR)
    .map(readPostFile)
    .filter((post): post is BlogPost => post !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export function getPost(slug: string): BlogPost | null {
  return getPosts().find((post) => post.slug === slug) ?? null;
}
