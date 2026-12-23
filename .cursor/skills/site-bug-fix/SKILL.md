---
name: site-bug-fix
description: Use when reproducing and fixing a Dad Ledger site bug with a tight repro, a minimal scoped code change, a regression test, and a single unmerged pull request.
---

# Fix a Dad Ledger site bug

Reproduce the bug, ship the smallest fix that closes it, prove it with a regression test, and open one unmerged PR. No scope creep. No visual redesign unless the spec explicitly asks for one.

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

Use this skill when a spec reports broken behavior on the Dad Ledger site: wrong status codes, failed forms that the spec allows you to touch, incorrect data, regressions, or runtime errors. Do not use it to publish a new essay or to run a broad SEO rewrite.

## Required sequence

Follow this order. Do not skip ahead.

1. **Tight repro.** Write the failing URL, input, and observed vs expected result. Reproduce locally with `npm run dev` or `npm run build` plus `npm start` when the bug is production-only. If you cannot reproduce, `STOP`.
2. **Minimal scoped fix.** Change only the files required to close the repro. Do not refactor nearby code, rename files, restyle UI, or "clean up" unrelated warnings. The existing `rate-audit-form.tsx` lint warning stays unless the spec explicitly targets that file.
3. **Regression test.** Add or extend a test under `src/__tests__/` that fails before the fix and passes after it. Keep `src/__tests__/seo.test.ts` and `src/__tests__/video-archive.test.ts` passing.
4. **All 4 checks green.** Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.
5. **One PR.** Open a single PR against `main`. Do not merge.

## Scope rules

- Match the spec. Extra pages, copy edits, dependency bumps, and visual redesign are out of scope unless the spec names them.
- If the bug is in an off-limits path, `STOP`. Kajabi form bugs need an explicit spec before any edit.
- If the fix would change robots, JSON-LD, sitemap, or llms files, keep the SEO/AEO locks from the live code: `src/app/robots.ts` allowlist and disallows, archive-only `VideoObject` durations, and synced `public/llms.txt` / `public/llms-full.txt`.
- If the fix would publish or rewire a blog post, follow the publish wiring: `content/blog/<slug>.md`, `src/data/youtube-archive.json`, `src/data/episode-details.ts`, `src/data/companions.ts`, `src/data/page-faqs.ts` when applicable, both llms files, and sitemap coverage.

## Workflow

1. Fetch latest `main`. Create a clean branch. Confirm a clean tree.
2. List open PRs. Apply the collision and off-limits checks. `STOP` if needed.
3. Reproduce, fix, test, and run the four green checks.
4. Open one PR against `main`. Do not merge.
5. After deploy, run the smoke gate. Report CI `verify` and Vercel `Ready`. Do not claim a Vercel Auth preview click.

## Report

Include the repro, PR URL, branch name, head SHA, files changed, the four local check results, CI `verify`, and Vercel `Ready`. If stopped, report `STOP` and the reason with a clean tree.
