export type EpisodeKeyNumber = {
  label: string;
  value: string;
  note?: string;
};

export type EpisodeSource = {
  label: string;
  url: string;
};

export type EpisodeClip = {
  name: string;
  startSeconds: number;
  endSeconds?: number;
};

export type EpisodeDetails = {
  directAnswer?: string;
  keyNumbers?: EpisodeKeyNumber[];
  asOf?: string;
  sources?: EpisodeSource[];
  transcript?: string;
  clips?: EpisodeClip[];
  description?: string;
};

// Keyed by YouTube video id (e.g. "dQw4w9WgXcQ").
export const episodeDetails: Record<string, EpisodeDetails> = {
  "lI5PNVuKODM": {
    directAnswer: "On Tuesday, December 22, 2026, SpaceX caught Ship 43 with the Starbase launch tower, about 22.5 hours after liftoff and one day after the same tower caught Booster 23. SpaceX posted: \"This flight marks the first time an orbital launch vehicle was fully recovered back on the launch pad.\" The ship is the harder half to reuse, and the next test is turnaround: how fast the same hardware can fly again.",
    keyNumbers: [
      {
        label: "Ship 43 catch",
        value: "Tuesday, December 22, 2026, about 12:45 PM MT",
        note: "SpaceX: \"Mechazilla catches Starship!\"",
      },
      {
        label: "Time from liftoff",
        value: "About 22.5 hours",
        note: "Broadcast clock about T+ 22:31:31 at the catch",
      },
      {
        label: "Liftoff",
        value: "Monday, December 21, 2026, 2:14 PM MT",
        note: "Starbase",
      },
      {
        label: "Booster 23 catch",
        value: "About 6.5 minutes after liftoff",
        note: "Monday, December 21, 2026",
      },
      {
        label: "Time in orbit before return",
        value: "About 21 hours",
      },
      {
        label: "Payload delivered Monday",
        value: "24 Starlink V3 satellites",
        note: "1 terabit of capacity each, per SpaceX",
      },
      {
        label: "Turnaround",
        value: "Not yet proven",
        note: "How fast the same hardware can fly again",
      },
    ],
    asOf: "2026-12-22",
    sources: [
      {
        label: "SpaceX on X, \"Mechazilla catches Starship!\" (December 22, 2026)",
        url: "https://x.com/SpaceX/status/2135462114399494413",
      },
      {
        label: "SpaceX on X, first full recovery of an orbital launch vehicle back on the launch pad (December 22, 2026)",
        url: "https://x.com/SpaceX/status/2135462210201907359",
      },
      {
        label: "SpaceX on X, \"Starship is reentering Earth's atmosphere\" (December 22, 2026)",
        url: "https://x.com/SpaceX/status/2135456917824696570",
      },
      {
        label: "SpaceX on X, banking maneuver and final approach (December 22, 2026)",
        url: "https://x.com/SpaceX/status/2135461413741011085",
      },
      {
        label: "SpaceX on X, booster moved from the pad overnight (December 22, 2026)",
        url: "https://x.com/SpaceX/status/2135446949251985744",
      },
    ],
  },
  "0l-u4Hmyudk": {
    directAnswer: "Elon Musk wrote that he sees a path to SpaceX being worth \"orders of magnitude\" more than the current Earth economy. At 100x world GDP (about $12.8 quadrillion), 2 shares of SpaceX worth $308 today would equal about $1,885,033, before dilution. That's a best-case thought experiment, not a family financial plan. At 7% a year, 2 shares plus $25 a month reaches about $11,809 in 18 years and about $32,844 in 30 years. Illustrative math only, not financial advice.",
    keyNumbers: [
      {
        label: "Starting value",
        value: "2 shares = $308.00",
        note: "2 x the Friday, December 18, 2026 close of $154.00",
      },
      {
        label: "World nominal GDP, 2026",
        value: "About $128.004 trillion",
        note: "IMF World Economic Outlook, October 2026",
      },
      {
        label: "100x world GDP",
        value: "About $12.8 quadrillion",
      },
      {
        label: "SpaceX shares outstanding",
        value: "13,581,063,709",
        note: "Q3 2026 Form 10-Q cover",
      },
      {
        label: "2 shares at 100x world GDP",
        value: "About $1,885,033",
        note: "Flat share count; illustrative, not a forecast",
      },
      {
        label: "Same, share count doubled",
        value: "About $942,517",
        note: "Dilution check",
      },
      {
        label: "Same, five times the shares",
        value: "About $377,007",
        note: "Dilution check",
      },
      {
        label: "2 shares + $25/month at 7%",
        value: "About $11,809 (18 yrs); about $32,844 (30 yrs)",
        note: "Illustrative",
      },
      {
        label: "$25/month at 7%, value at 18",
        value: "About $10,768 from birth; $4,327 from age 8; $1,380 from age 14",
        note: "Starting-age gap",
      },
    ],
    asOf: "2026-12-22",
    sources: [
      {
        label: "Elon Musk on X, October 8, 2026",
        url: "https://x.com/elonmusk/status/2108315261044445330",
      },
      {
        label: "Elon Musk on X, October 9, 2026",
        url: "https://x.com/elonmusk/status/2108561824400691429",
      },
      {
        label: "IMF World Economic Outlook, October 2026",
        url: "https://www.imf.org/en/publications/weo/issues/2026/10/13/world-economic-outlook-october-2026",
      },
      {
        label: "SpaceX Q3 2026 Form 10-Q cover",
        url: "https://www.sec.gov/Archives/edgar/data/1181412/000162828026066880/R1.htm",
      },
      {
        label: "The College Investor, December 21, 2026",
        url: "https://thecollegeinvestor.com/96173/spacex-shares-arrive-trump-accounts/",
      },
      {
        label: "Trump Accounts overview",
        url: "https://trumpaccount.com/us/en/support/articles/overview/",
      },
      {
        label: "IRS, IRA contribution limits",
        url: "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-ira-contribution-limits",
      },
      {
        label: "IRS Topic 313, 529 plans",
        url: "https://www.irs.gov/taxtopics/tc313",
      },
      {
        label: "IRS Topic 553, kiddie tax",
        url: "https://www.irs.gov/taxtopics/tc553",
      },
    ],
  },
  "cKBjxCr8Rgc": {
    directAnswer: "On Monday, December 21, 2026, Starship Flight 16 lifted off from Starbase, and about six and a half minutes later SpaceX caught Super Heavy Booster 23 with the tower's chopsticks. Ship 43 continued to an orbit about 275 km up and began deploying 24 Starlink V3 satellites, with its own return attempt planned for Tuesday, December 22, 2026. The catch was the booster only.",
    keyNumbers: [
      {
        label: "Launch date",
        value: "Monday, December 21, 2026",
        note: "A day after a scrub caused by a ground-side propellant leak",
      },
      {
        label: "Hardware",
        value: "Booster 23 and Ship 43",
        note: "Starbase, Texas",
      },
      {
        label: "Hot-staging",
        value: "About 2.5 minutes after liftoff",
      },
      {
        label: "Booster catch",
        value: "About 6.5 minutes after liftoff",
        note: "\"Super Heavy has been caught by Mechazilla!\"",
      },
      {
        label: "Ship's orbit",
        value: "About 275 km up",
      },
      {
        label: "Payload",
        value: "24 Starlink V3 satellites",
        note: "1 terabit of capacity each, per SpaceX",
      },
      {
        label: "Ship's return attempt",
        value: "Planned for Tuesday, December 22, 2026",
        note: "As of the episode's recording",
      },
      {
        label: "Kids' SpaceX shares",
        value: "2 shares per child, valued at $308",
        note: "Started landing the same Monday",
      },
    ],
    asOf: "2026-12-21",
    sources: [
      {
        label: "SpaceX on X, \"Super Heavy has been caught by Mechazilla!\"",
        url: "https://x.com/SpaceX/status/2135123539711697034",
      },
      {
        label: "SpaceX on X, \"Liftoff of Starship!\"",
        url: "https://x.com/SpaceX/status/2135121847352004900",
      },
      {
        label: "SpaceX on X, orbital insertion",
        url: "https://x.com/SpaceX/status/2135128499014787518",
      },
      {
        label: "SpaceX on X, Starlink V3 deployment",
        url: "https://x.com/SpaceX/status/2135132957543161906",
      },
      {
        label: "SpaceX, Starship Flight 16 mission page",
        url: "https://www.spacex.com/launches/starship-flight-16",
      },
      {
        label: "Space.com, December 21, 2026",
        url: "https://www.space.com/space-exploration/launches-spacecraft/spacex-starship-flight-16-super-heavy-catch-starlink-satellites",
      },
    ],
  },
  "dJJXRErJwEc": {
    directAnswer: "On Monday, December 21, 2026, SpaceX shares started landing in claimed Trump Accounts: two shares per child, one from SpaceX and one matched by Elon Musk, with certificates showing \"2 shares of SpaceX valued at $308.00.\" On their own, two shares can grow, but the bigger lesson is ownership, and the bigger engine is a small, steady family habit. Illustrative math only, not financial advice.",
    keyNumbers: [
      {
        label: "Shares that landed",
        value: "2 per child",
        note: "One from SpaceX, one matched by Elon Musk",
      },
      {
        label: "Certificate value",
        value: "$308.00",
        note: "2 x the Friday, December 18, 2026 close of $154.00",
      },
      {
        label: "SPCX 52-week range",
        value: "$104.83 to $225.64",
        note: "At the low, 2 shares were worth about $210",
      },
      {
        label: "2 shares held at 7%",
        value: "About $1,041 (18 yrs); about $2,345 (30 yrs)",
        note: "Illustrative",
      },
      {
        label: "2 shares held at 15%",
        value: "About $20,393 (30 yrs)",
        note: "Illustrative",
      },
      {
        label: "After 3% inflation",
        value: "About $966 in today's money",
        note: "$2,345 after 30 years at 7%",
      },
      {
        label: "2 shares + $25/month at 7%",
        value: "About $11,809 in 18 years",
        note: "Roughly 11x the shares alone",
      },
      {
        label: "2 shares + $50/month at 7%",
        value: "About $22,577 in 18 years",
        note: "Illustrative",
      },
    ],
    asOf: "2026-12-21",
    sources: [
      {
        label: "CNBC, SpaceX shares hit Trump Accounts on Monday, December 21, 2026",
        url: "https://www.cnbc.com/2026/12/21/spacex-trump-accounts.html",
      },
      {
        label: "The College Investor, Free SpaceX Stock Is Landing In Trump Accounts Now, December 21, 2026",
        url: "https://thecollegeinvestor.com/96173/spacex-shares-arrive-trump-accounts/",
      },
      {
        label: "Teslarati, Musk says more on the way, December 21, 2026",
        url: "https://www.teslarati.com/spacex-shares-arrive-in-kids-trump-accounts-musk-says-more-on-the-way/",
      },
      {
        label: "StockAnalysis, SPCX price history",
        url: "https://stockanalysis.com/stocks/spcx/history/",
      },
      {
        label: "SpaceX press release, lock-up waiver, December 16, 2026",
        url: "https://www.prnewswire.com/news-releases/spacex-announces-lock-up-waiver-for-elon-musks-contribution-of-class-a-shares-to-trump-accounts-302970153.html",
      },
      {
        label: "26 U.S.C. §530A, Trump accounts",
        url: "https://uscode.house.gov/us/usc/t26/s530A/",
      },
      {
        label: "Federal Register, Trump Accounts temporary regulations, September 30, 2026",
        url: "https://www.federalregister.gov/documents/2026/09/30/2026-20026/trump-accounts",
      },
      {
        label: "Trump Accounts overview",
        url: "https://trumpaccount.com/us/en/support/articles/overview/",
      },
    ],
  },
  "LOO2gwvVM_E": {
    directAnswer: "Starship Flight 16, with Booster 23 and Ship 43 on Pad 2 at Starbase, Texas, was set up to try catching both halves of an orbital rocket back at the launch site, which SpaceX said would mark \"the first full recovery of an orbital launch system.\" It carried 24 Starlink V3 satellites. This episode was published Sunday, December 20, 2026, before the flight, as a preview. For launch-day results, see Ep25, the Flight 16 booster catch breakdown.",
    keyNumbers: [
      {
        label: "Flight",
        value: "Starship Flight 16",
        note: "Booster 23 and Ship 43, Pad 2, Starbase, Texas",
      },
      {
        label: "Launch window",
        value: "75 minutes, opening 3:00 PM CT",
        note: "2:00 PM MT / 4:00 PM ET",
      },
      {
        label: "Launch date as of publication",
        value: "Monday, December 21, 2026",
        note: "After a ground-side propellant leak scrubbed the Sunday, December 20 attempt",
      },
      {
        label: "Cargo",
        value: "24 Starlink V3 satellites",
        note: "About 1 Tbps of downlink each, roughly 10x a V2 satellite",
      },
      {
        label: "Added capacity",
        value: "About 24 Tbps",
        note: "If all 24 deploy and check out",
      },
      {
        label: "Starship V3 launch vs. Falcon 9 V2 launch",
        value: "About 20x the capacity",
        note: "Per Starlink",
      },
      {
        label: "Booster catch",
        value: "About 6.5 minutes after liftoff",
        note: "Planned",
      },
      {
        label: "Ship's time in orbit",
        value: "Roughly 22.5 hours, about 14 orbits",
        note: "Planned mission profile",
      },
    ],
    asOf: "2026-12-20",
    sources: [
      {
        label: "SpaceX, Starship Flight 16 mission page",
        url: "https://www.spacex.com/launches/starship-flight-16",
      },
      {
        label: "SpaceX, Starship Flight 15 mission page",
        url: "https://www.spacex.com/launches/starship-flight-15",
      },
      {
        label: "SpaceX, \"Don't Panic\" (Flight 15 documentary)",
        url: "https://www.spacex.com/content/starship/dont-panic",
      },
      {
        label: "Starlink, Starlink Version 3 Satellites",
        url: "https://starlink.com/updates/starlink-version-3-satellites",
      },
      {
        label: "Space.com, Flight 16 launch time and timeline, December 18, 2026",
        url: "https://www.space.com/space-exploration/launches-spacecraft/spacex-starship-flight-16-launch-double-landing-test-what-time-full-timeline",
      },
      {
        label: "NASASpaceflight, Flight 16 duo move to Pad 2, December 19, 2026",
        url: "https://www.nasaspaceflight.com/2026/12/starship-flight-16-pad-2-24-completes-first-tanking-39a/",
      },
      {
        label: "SpaceX on X, December 20, 2026, Sunday scrub",
        url: "https://x.com/SpaceX/status/2134762953823904135",
      },
    ],
  },
};
