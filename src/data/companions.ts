export const companionPostByVideoId: Record<string, string> = {
  qTmoYc8J_00: "spacex-shares-trump-accounts-app",
  LOO2gwvVM_E: "starship-flight-16-double-catch-flywheel",
  dJJXRErJwEc: "your-kid-owns-spacex-now-2-shares",
  "0l-u4Hmyudk": "spacex-100x-world-gdp-compounding",
  cKBjxCr8Rgc: "starship-flight-16-booster-catch",
  lI5PNVuKODM: "starship-flight-16-ship-43-double-catch",
};

export const companionVideoByPostSlug: Record<string, string> = Object.fromEntries(
  Object.entries(companionPostByVideoId).map(([videoId, slug]) => [slug, videoId]),
);
