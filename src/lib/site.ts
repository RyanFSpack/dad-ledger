export const site = {
  name: "The Dad Ledger",
  description:
    "Money explained for dads. Faith, family, and fatherhood, in plain language. Dads teaching dads.",
  seoDescription:
    "The Dad Ledger explains money for dads in plain language: faith, family, fatherhood, and household decisions. Hosted by Ryan Fields-Spack. Start here.",
  tagline: "Money explained for dads.",
  motto: "Dads teaching dads.",
  host: "Ryan Fields-Spack",
  hostShortName: "Ryan Fields",
  handle: "@TheDadLedger",
  youtubeUrl: "https://www.youtube.com/@TheDadLedger",
  subscribeUrl: "https://www.youtube.com/@TheDadLedger?sub_confirmation=1",
  channelId: "UCg2-WgvQz3n6laeNgGa732g",
  youtubeFeedUrl:
    "https://www.youtube.com/feeds/videos.xml?channel_id=UCg2-WgvQz3n6laeNgGa732g",
  podcastFeedUrl: "https://anchor.fm/s/106963c94/podcast/rss",
  spotifyUrl: "https://open.spotify.com/show/2ZAp5zuAneDUscecVumX1F",
  dadKitCheckUrl: "https://dadkitcheck.com",
  canonicalOrigin: "https://www.dadledger.com",
  bio: "Ryan Fields-Spack has 27 years in EMS, fire, emergency, and crisis management, 13 of them as a paramedic. He is a former Aurora Fire Captain and ran the EMT Basic program at Community College of Aurora.",
} as const;

export const siteSameAs = [site.youtubeUrl, site.spotifyUrl] as const;
