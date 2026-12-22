# The Dad Ledger

Public site for [The Dad Ledger](https://www.youtube.com/@TheDadLedger): money explained for dads. Faith, family, and fatherhood, in plain language. Hosted by Ryan Fields-Spack.

The site lists the latest YouTube uploads and podcast episodes, with a blog ready for essays. It is not a membership, a course, or a store.

Do not attach `dadledger.com` or change DNS from this project. Canonical links point at `https://www.dadledger.com` so the cutover is a later, separate step.

## Local development

Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run typecheck
npm run lint
npm run build
```

## Pages

- `/` home: latest YouTube videos, a few podcast episodes, email signup, and a short link to [dadkitcheck.com](https://dadkitcheck.com)
- `/episodes` every video in the public YouTube channel feed
- `/podcast` episodes from the Anchor RSS, with a link to Spotify
- `/blog` and `/blog/[slug]` essays from `content/blog`
- `/about` placeholder for Ryan
- `/privacy`

YouTube and podcast feeds are fetched at build time and revalidated every hour (`revalidate: 3600`). YouTube's public channel feed returns the newest uploads (15 at a time), so `/episodes` follows that feed rather than a hand-kept archive.

## Blog

Add a Markdown file at `content/blog/your-slug.md`. No posts ship with the site. Front matter:

```md
---
title: A calm title
description: One or two sentences for the index and for search.
date: 2026-12-11
---

The essay, in Markdown or MDX.
```

The slug is the filename. Use lowercase letters, numbers, and hyphens.

## Email signup

Set one of these in the host environment, then redeploy. Neither value is invented in the repo. If both are empty, the home page says to subscribe on YouTube.

- `KAJABI_FORM_URL` — the embed script URL Kajabi gives you (`…/embed.js`), or an https form URL used as the form `action`
- `KAJABI_EMBED_ID` — the numeric form id, used only when `KAJABI_FORM_URL` is the site origin (`https://example.mykajabi.com`). The page then loads `/forms/<id>/embed.js` on that origin.

See `.env.example`. A form URL posts the email field `form_submission[email]`, which is the field name on Kajabi's form HTML. The embed script is the better match when Kajabi expects its own embed.

## Redirects

Old Kajabi paths redirect with status 301:

- `/crypto`, `/store`, `/library`, and `/login` go to `/`
- `/contact` goes to `/about`
- `/blog?tag=…` goes to `/blog` (in `src/proxy.ts`, because a `next.config` redirect keeps the query and would loop)
- `/blog/<slug>` is left alone. Unknown slugs 404 until a post exists.

## Deploy on Vercel

1. The GitHub repository is `RyanFSpack/dad-ledger`. Framework preset: Next.js.
2. No environment variables are required for the YouTube fallback.
3. Do not add `dadledger.com` as a custom domain, and do not change DNS.

## Still for Ryan

- Add any official social profile URLs that should appear in Person `sameAs`.
- Paste the Kajabi form URL or embed id when the list should open.
- Add blog posts in `content/blog` when there is an essay to publish.
- Attach the domain only when you are ready to cut over. This repo does not do that.
