# SEO and AEO audit — 22 December 2026

Scope: the `dad-ledger` repository and the public site at `https://www.dadledger.com`. This pass branched from `main`. Open PR #21 was left untouched.

## What was already in place

- Canonical origin `https://www.dadledger.com` in metadata, sitemap, and robots.
- `app/robots.ts` allowed all agents and pointed at the sitemap. Preview deployments already blocked indexing.
- `app/sitemap.ts` listed core pages, blog posts, `/rate-audit`, and episode URLs from the YouTube archive plus the live feed.
- Root layout set `metadataBase`, Open Graph, Twitter `summary_large_image`, and a basic `WebSite` JSON-LD block.
- Episode pages already shipped `VideoObject`, `Article`, and `BreadcrumbList` JSON-LD, plus direct-answer blocks on the six most recent companion episodes.
- Blog essays already opened with a direct answer and linked related episodes and `/rate-audit`.
- Google Search Console verification tag was present.
- Kajabi leftovers already 301 to `/`, `/about`, or `/blog`.

## Issues found

### Technical SEO and crawlability

- `robots.txt` did not name major search or answer-engine bots, and it did not disallow private or post-conversion paths (`/rate-audit/app`, `/rate-audit/thank-you`, `/kajabi/`).
- `/llms.txt` returned 404 on the live site.
- Root canonical omitted the trailing slash used by `canonicalUrl("/")`.
- Static page titles were short or generic (`About`, `Blog`, `Episodes`). Several descriptions were under 140 characters or reused the sitewide blurb.
- Episode and blog descriptions could exceed 155 characters because they reused long direct answers.
- Home page video cards sent crawlers and visitors to YouTube instead of the on-site episode pages.
- Footer omitted `/rate-audit`.
- About page still showed a public “TODO for Ryan” placeholder, which is a weak E-E-A-T signal.
- `next.config.ts` did not set the Vercel Hobby image cache TTL or WebP-only format.

### Structured data and AEO

- Sitewide JSON-LD named the publisher but did not publish a full `Organization` + `Person` + `WebSite` graph.
- Host name in schema and copy was `Ryan Fields`, without the verified credentials.
- `sameAs` listed YouTube and Spotify only. No other official profiles are stored in this repo, so none were invented.
- Blog posts had no `BlogPosting` JSON-LD or breadcrumb markup.
- Nested routes other than episode pages had no visible breadcrumbs.
- Core guides and tools had no FAQ sections or `FAQPage` markup.
- Home, About, Episodes, Podcast, Blog, and `/rate-audit` lacked a 40–60 word answer-first summary.
- Episode `VideoObject` omitted duration even though `duration_seconds` is in the archive. View counts were not added.

### On-page and internal linking

- Thumbnail `alt` text was empty on video cards and the Lite YouTube poster.
- Podcast episode titles on `/podcast` used `h3` directly under the page `h1`.
- Episode pages without companion notes had no direct-answer block.
- Most episode pages did not link to a companion essay or `/rate-audit`.

## Fixes shipped

- Rewrote `robots.ts` to allow public pages for `*`, Googlebot, Bingbot, OAI-SearchBot, GPTBot, PerplexityBot, ClaudeBot, Google-Extended, Applebot-Extended, and Amazonbot, while disallowing `/rate-audit/app`, `/rate-audit/thank-you`, and `/kajabi/`. Sitemap remains `https://www.dadledger.com/sitemap.xml`. Preview deployments still disallow everything.
- Kept the sitemap limited to indexable public URLs. Thank-you and app routes stay out.
- Added `public/llms.txt` and `public/llms-full.txt` with the mission, verified bio, flagship tool, essays, and canonical URLs.
- Added a sitewide JSON-LD `@graph` for `Organization`, `Person`, and `WebSite`. Person `sameAs` uses only YouTube and Spotify from this repo.
- Added route JSON-LD: `ProfilePage` on About, `BlogPosting` on essays, `FAQPage` where a visible FAQ exists, `BreadcrumbList` on nested routes, and archive durations on `VideoObject` when `duration_seconds` is known.
- Added answer-first summaries, takeaways, and FAQ sections on Home, About, Episodes, Podcast, Blog, `/rate-audit`, companion essays, and the six detailed episode pages.
- Replaced the About placeholder with the verified bio: 27 years in EMS, fire, emergency, and crisis management, 13 of them as a paramedic; former Aurora Fire Captain; ran the EMT Basic program at Community College of Aurora.
- Tightened static titles and descriptions, clipped long meta descriptions, added descriptive thumbnail alt text, and repaired the podcast heading order.
- Pointed home video cards at episode pages, added breadcrumbs, companion links, footer `/rate-audit`, and related-page links so public pages are reachable from navigation or a parent index.
- Set `images.minimumCacheTTL` to `2678400` and `images.formats` to `['image/webp']`. Image quality and resolution were left unchanged. Global `unoptimized` was not enabled.

## Guardrails kept

- No fabricated ratings, reviews, view counts, or new financial figures.
- Educational disclaimer remains on money pages.
- Bio law: no “20+ year paramedic” and no “Aurora Community College”.
- No DNS or domain changes.

## Remaining items for Ryan

- Add any official social profile URLs that should appear in `sameAs` (X, LinkedIn, Apple Podcasts, and similar). They are not in this repo, so they were not invented.
- PR #21 still holds the SpaceX Trump Accounts explainer, savings-yield calculator, `/tools` index, and its own `llms.txt`. After that PR lands, fold those URLs into the sitemap and llms files from this branch or a follow-up.
- dadkitcheck.com is a separate site and repository. This PR covers Dad Ledger only.
- Kajabi form URL or embed id is still an environment setting, not an SEO markup issue.
- Domain cutover remains a separate step. Canonicals already point at `https://www.dadledger.com`.
