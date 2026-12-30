export const SPACEX_SERIES_HUB = {
  href: "/spacex-shares-trump-accounts",
  title: "SpaceX Shares in Trump Accounts: Dates & What Parents Need to Know",
} as const;

export const SPACEX_SERIES_POSTS = [
  {
    href: "/blog/your-kid-owns-spacex-now-2-shares",
    title: "How Much Are 2 Shares of SpaceX Worth? Kids' Rules & Math",
  },
  {
    href: "/blog/spacex-100x-world-gdp-compounding",
    title: "If SpaceX Hit 100x World GDP: What 2 Shares Could Become",
  },
  {
    href: "/blog/spacex-shares-trump-accounts-app",
    title: "SpaceX Shares for Kids: Who Qualifies and How to Claim",
  },
] as const;

export const SPACEX_SERIES_POST_SLUGS = [
  "your-kid-owns-spacex-now-2-shares",
  "spacex-100x-world-gdp-compounding",
  "spacex-shares-trump-accounts-app",
] as const;

export function isSpacexSeriesPost(slug: string): boolean {
  return (SPACEX_SERIES_POST_SLUGS as readonly string[]).includes(slug);
}
