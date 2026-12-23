---
name: publish-blog-post
description: Use when publishing a Ryan-approved Dad Ledger blog essay from a draft MDX and JSON file, including companion episode wiring, llms files, sitemap coverage, and a single unmerged PR.
---

# Publish a Dad Ledger blog post

Publish one Ryan-approved essay onto `RyanFSpack/dad-ledger`. One spec produces one pull request. Page copy comes from the approved draft and `Ledger Copy`. Do not invent public copy beyond button or label text.

## Universal fences

These rules apply to every job that uses this skill.

### PR and branch discipline

- One spec equals one PR, branched from the latest `main`.
- Never push to `main`. Never merge the PR.
- Maximum one fix round per job after the PR is open.
- Before editing, list open PRs on `RyanFSpack/dad-ledger`. Concurrent jobs must not collide on `src/data/youtube-archive.json`, sitemap coverage (`src/app/sitemap.ts` or generated `/sitemap.xml`), or `public/llms.txt` / `public/llms-full.txt`. Ignore old PR #4 when checking for those collisions. If another open PR already edits those files, stop.

### Off-limits paths and actions

- Never touch PR #4 or redirect rules while PR #4 is open. Redirect rules live in `next.config.ts` `redirects()` and `src/proxy.ts`.
- Never touch Kajabi embeds or forms without an explicit spec. That includes `src/components/kajabi-embed.tsx`, `src/components/rate-audit-form.tsx`, `src/components/signup-form.tsx`, `public/kajabi/`, and Kajabi env wiring.
- Never touch other repos: `dadkitcheck-site`, `classicalmath.games`, `Fieldscraft`, `nextjs-boilerplate`, `command-board`.
- Never spend money, turn on billing, or start paid plans.

### Stop with a clean tree

If the spec is ambiguous, touches an off-limits path, or conflicts with an open PR, stop with a clean working tree and report `STOP` plus the reason. Discard uncommitted work. Do not open a PR.

### Four green checks before opening a PR

All four must pass:

1. `npm run typecheck`
2. `npm run lint` — the only allowed finding is the existing warning in `src/components/rate-audit-form.tsx` (`@next/next/no-location-assign-relative-destination` on `window.location.assign("/rate-audit/thank-you")`). Any new warning or any error fails the gate.
3. `npm test` — must include `src/__tests__/seo.test.ts` and `src/__tests__/video-archive.test.ts`.
4. `npm run build`

Do not open the PR until all four are green.

### Post-deploy smoke gate

After deploy, confirm HTTP 200 on every changed or added URL, plus `/sitemap.xml`, `/robots.txt`, `/llms.txt`, and `/llms-full.txt`. Confirm zero 404 internal links.

Vercel preview URLs sit behind Vercel Auth. Do not claim a protected preview click-through. Report CI job `verify` status and Vercel `Ready` status instead.

### Vercel Hobby image budget

Preserve `next.config.ts` image settings: `minimumCacheTTL: 2678400` and `formats: ['image/webp']`. Do not add redundant `next/image` transforms. Use `unoptimized` only on icons, SVGs, or tiny badges. Never degrade photo quality. Current `next/image` usage is in `src/components/lite-youtube.tsx` and `src/components/video-card.tsx`.

### Brand, legal, and privacy locks

- Page copy comes strictly from `Ledger Copy` (Ryan-approved). Never invent public copy beyond button or label text.
- Include `Education, not financial advice.` on finance and investing pages. Keep an affiliate disclosure on every affiliate link.
- No LLC name or street address in public copy.
- Verified Ryan bio only: 27 years in EMS, fire, emergency, and crisis management, 13 as a paramedic. Never write `"20+ year paramedic"`. Former Aurora Fire Captain. Ran the EMT Basic program at **Community College of Aurora**. Never write `"Aurora Community College"`. Canonical bio lives in `src/lib/site.ts` as `site.bio`.

## When to use

Use this skill when a spec asks to publish a Dad Ledger essay from a Ryan-approved draft. Do not use it for SEO-only work or unrelated bug fixes.

## Ingest the approved draft

1. Read the Ryan-approved MDX plus JSON draft from `/workspace/org/dad-ledger-site/blog-drafts/*.md`.
2. Confirm the spec names the slug, YouTube ID, and that the draft is Ryan-approved. If any of those are missing, `STOP`.
3. Strip any top `{/* SITE BUILDER NOTE ... */}` comment block and any trailing `{/* EPISODE-DETAILS ... */}` comment block before committing. Those strings must not appear in `content/blog/`, `public/llms.txt`, or `public/llms-full.txt`. `src/__tests__/seo.test.ts` asserts the llms files do not contain `SITE BUILDER NOTE` or `EPISODE-DETAILS`.

## Verify frontmatter

Committed posts live at `content/blog/<slug>.md`. The filename slug must match `^[a-z0-9]+(?:-[a-z0-9]+)*$` (`src/lib/blog.ts`).

Existing posts use this frontmatter shape. Verify every field that the draft provides:

- `title`
- `description`
- `excerpt`
- `slug` (must match the filename)
- `date` (`YYYY-MM-DD`)
- `youtubeId` (exact YouTube ID)
- `tags`

`src/lib/blog.ts` currently reads `title`, `description`, and `date` for listing and metadata. Still keep the full approved frontmatter intact. Do not rewrite title, description, or body copy.

## Wire the post into the site

A companion essay is not published until these pieces agree:

| Piece | Path | What to do |
| --- | --- | --- |
| MDX post | `content/blog/<slug>.md` | Commit the stripped, approved essay. |
| Archive | `src/data/youtube-archive.json` | Add or confirm the catalog entry: `id`, `title`, `published_at`, `duration_seconds`, `is_short`. Use the real archive duration. Do not invent duration. |
| Episode details | `src/data/episode-details.ts` | Key by YouTube ID. Use approved direct answer, key numbers, sources, and description when the draft supplies them. |
| Companions | `src/data/companions.ts` | Add `companionPostByVideoId[youtubeId] = slug`. The reverse map `companionVideoByPostSlug` is derived from that object. |
| FAQs | `src/data/page-faqs.ts` | When the draft includes FAQs, add them to `blogPostFaqs[slug]` and point `episodeFaqs[youtubeId]` at the same FAQ list. |
| Short llms index | `public/llms.txt` | Add the essay and episode with canonical `https://www.dadledger.com` URLs. Keep the verified bio. |
| Full llms index | `public/llms-full.txt` | Same coverage as `llms.txt`, with the longer approved summaries. |
| Sitemap | `src/app/sitemap.ts` | Blog URLs come from `getPosts()` (`/blog/<slug>`). Episode URLs come from `getAllYouTubeVideos()` (`/episodes/<id>`). Confirm the new post file and archive ID will appear. Do not hardcode a second sitemap. |

## Embed and links

- The MDX body must use `<LiteYouTube id="EXACT_YOUTUBE_ID" title="..." />` with the exact YouTube ID from the draft and archive.
- `src/app/blog/[slug]/page.tsx` registers `LiteYouTube` from `src/components/lite-youtube.tsx`.
- Every internal link in the essay, episode page, llms files, and nav must resolve HTTP 200. Check `/blog/<slug>`, `/episodes/<youtubeId>`, and any other on-site paths the draft links.

## Tests

If `src/__tests__/video-archive.test.ts` asserts catalog counts or specific entries, update those assertions to match the new archive. Current catalog assertions include total length, long-form count, shorts count, and required episode IDs.

If `src/__tests__/seo.test.ts` asserts llms URLs, bio strings, or robots rules, update it only when the published URLs or required strings change. Keep the verified bio assertions.

## Workflow

1. Fetch latest `main`. Create a clean branch. Confirm a clean tree.
2. List open PRs. Apply the collision and off-limits checks. `STOP` if needed.
3. Ingest, strip, and verify the draft.
4. Wire the files in the table above. Keep copy identical to the approved draft and `Ledger Copy`.
5. Run the four green checks.
6. Open one PR against `main`. Do not merge.
7. After deploy, run the smoke gate. Report CI `verify` and Vercel `Ready`. Do not claim a Vercel Auth preview click.

## Report

Include PR URL, branch name, head SHA, files changed, the four local check results, CI `verify`, and Vercel `Ready`. If stopped, report `STOP` and the reason with a clean tree.
