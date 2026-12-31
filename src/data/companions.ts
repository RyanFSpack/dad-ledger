export const companionPostByVideoId: Record<string, string> = {
  ABFYUYvoQWo: "optimus-gen-3",
  qTmoYc8J_00: "spacex-shares-trump-accounts-app",
  LOO2gwvVM_E: "starship-flight-16-double-catch-flywheel",
  dJJXRErJwEc: "your-kid-owns-spacex-now-2-shares",
  "0l-u4Hmyudk": "spacex-100x-world-gdp-compounding",
  cKBjxCr8Rgc: "starship-flight-16-booster-catch",
  lI5PNVuKODM: "starship-flight-16-ship-43-double-catch",
  pV_wdU7o1FU: "raise-a-builder-spacex-ownership-part-3",
  N0iNvHJa10U: "tesla-more-than-cars",
  e9bYNmHOjzQ: "cybercab-fleet-business-for-dads",
  boU_vijyLLg: "100k-silent-tax-money-leaks",
  "-UKjPJjOPrQ": "1929-crash-three-money-rules",
  "4V4CFtoBgZU": "us-strike-on-cuba-5ws",
  "bddvoJ-Thk8": "mkbhd-cybercab-see-the-future",
  F_G7bxlDMbA: "fednow-january-4-2027",
};

export const companionVideoByPostSlug: Record<string, string> = Object.fromEntries(
  Object.entries(companionPostByVideoId).map(([videoId, slug]) => [slug, videoId]),
);
