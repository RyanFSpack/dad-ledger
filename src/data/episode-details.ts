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
  F_G7bxlDMbA: {
    directAnswer:
      "Starting Monday, January 4, 2027, banks and credit unions that enroll can use FedNow, the Federal Reserve's instant payment service, for the U.S. part of certain international payments. FedNow already moves money between participating banks and credit unions within seconds, around the clock. The new cross-border feature is optional for financial institutions, so your banking app may look exactly the same that day. Before January 4, 2027, ask your bank one question: Can I both send and receive instant payments through FedNow?",
    keyNumbers: [
      {
        label: "FedNow launch",
        value: "July 20, 2023",
        note: "35 early-adopting banks and credit unions, plus the U.S. Treasury's Bureau of the Fiscal Service",
      },
      {
        label: "Live participating institutions",
        value: "2,039",
        note: "As of December 28, 2026",
      },
      {
        label: "Network transaction limit",
        value: "$10 million",
        note: "Financial institutions can set lower limits",
      },
      {
        label: "2027 pricing effective",
        value: "January 1, 2027",
        note: "Bank participation fee of $25 per routing number per month discounted to $0 in 2027; $0.045 per payment origination",
      },
      {
        label: "Cross-border rule effective",
        value: "Monday, January 4, 2027",
        note: "FedNow carries the U.S. part; correspondent banks carry the international part",
      },
      {
        label: "Cross-border participation",
        value: "Optional until at least 2028",
        note: "Institutions must enroll",
      },
    ],
    asOf: "2026-12-31",
    sources: [
      {
        label:
          "Federal Reserve Financial Services, FedNow participants and service providers, list updated December 28, 2026",
        url: "https://www.frbservices.org/financial-services/fednow/organizations",
      },
      {
        label:
          "Federal Register, Vol. 91, No. 232, December 4, 2026, Regulation J final rule, effective January 4, 2027",
        url: "https://www.govinfo.gov/content/pkg/FR-2026-12-04/pdf/2026-24698.pdf",
      },
      {
        label:
          "Federal Reserve Financial Services, December 4, 2026, FedNow Service enables cross-border transaction capabilities",
        url: "https://www.frbservices.org/news/press-releases/fednow-enables-cross-border-capabilities/",
      },
      {
        label:
          "Federal Reserve Board, July 20, 2023, announcement that the FedNow Service is live",
        url: "https://www.federalreserve.gov/newsevents/pressreleases/other20230720a.htm",
      },
      {
        label: "Federal Reserve Financial Services, About the FedNow Service",
        url: "https://www.frbservices.org/financial-services/fednow/about.html",
      },
      {
        label:
          "Federal Reserve Financial Services, FedNow live participants list, December 28, 2026",
        url: "https://www.frbservices.org/wp-content/uploads/fednow-live-participants-122826.xlsx",
      },
      {
        label:
          "Federal Reserve Financial Services, September 9, 2025, FedNow transaction limit increase",
        url: "https://www.frbservices.org/news/press-releases/090525-fednow-transaction-limit-increase/",
      },
      {
        label:
          "Federal Reserve Board, December 1, 2026, final amendments to subpart C of Regulation J (Docket R-1891)",
        url: "https://www.federalreserve.gov/newsevents/pressreleases/files/other20261201a1.pdf",
      },
      {
        label:
          "Federal Reserve Financial Services Fed360, November 19, 2026, 2027 fees and payment modernization efforts",
        url: "https://www.frbservices.org/news/fed360/issues/2027-federal-reserve-financial-services-fees-payment-modernization-efforts",
      },
      {
        label:
          "Federal Reserve Financial Services, FedNow Service 2027 Fee Schedule, effective January 1, 2027",
        url: "https://www.frbservices.org/resources/service-fees/fednow-2027/",
      },
      {
        label:
          "FedNow Explorer, Unlock instant payment use cases with the FedNow Service",
        url: "https://explore.fednow.org/resources/unlock-instant-payment-use-cases-with-the-fednow-service.pdf",
      },
      {
        label:
          "Federal Reserve Financial Services, What is ISO 20022 and why does it matter?",
        url: "https://www.frbservices.org/financial-services/fednow-service/iso-20022-why-does-it-matter/",
      },
      {
        label: "FedNow Explorer, Guide to Liquidity Management Transfers",
        url: "https://explore.fednow.org/resources/fednow-liquidity-management-transfers-guide.pdf",
      },
      {
        label:
          "Federal Reserve Board FAQ, Is the FedNow Service replacing cash? Is it a central bank digital currency?",
        url: "https://www.federalreserve.gov/faqs/is-fednow-replacing-cash-is-it-a-central-bank-digital-currency.htm",
      },
      {
        label:
          "Federal Reserve Banks, Summary of Changes to Operating Circular 8, effective January 4, 2027",
        url: "https://www.frbservices.org/wp-content/uploads/010427-summary-of-changes.pdf",
      },
      {
        label: "Ripple Payments Payout Network Guide",
        url: "https://ripple.com/reports/Ripple-Payments-Payout-Network-Guide.pdf",
      },
      {
        label: "Bank for International Settlements, May 27, 2026, Project Agorá",
        url: "https://www.bis.org/media-releases/20260527-project-agora-shows-how-tokenisation-can-improve-wholesale-cross-border-payments-work-will",
      },
      {
        label:
          "Federal Reserve Vice Chair for Supervision Michelle Bowman, May 5, 2026, A Coordinated Approach to Consumer Fraud Protection",
        url: "https://www.federalreserve.gov/newsevents/speech/bowman20260505a.htm",
      },
      {
        label:
          "Federal Reserve Financial Services, Payment Fraud Mitigation resource center",
        url: "https://www.frbservices.org/resources/resource-centers/fraud-mitigation-resource-center/payment/",
      },
    ],
  },
  "bddvoJ-Thk8": {
    directAnswer:
      'On Tuesday, December 29, 2026, Marques Brownlee (MKBHD) posted an eight-minute walkthrough of his Tesla Cybercab, a car with no steering wheel and no pedals. His caption called it "The state of the third privately owned Cybercab," six days after Tesla delivered the first private Cybercab to Matt Holm in Austin on December 23, 2026. Brownlee called the car "a fascinating glimpse into the future" and "a very obviously buggy, not really ready for regular people type of product." For a dad, that\'s a reason to watch closely, not a reason to rush out and buy.',
    keyNumbers: [
      {
        label: "Brownlee's Cybercab walkthrough",
        value: "December 29, 2026",
        note: 'Caption: "The state of the third privately owned Cybercab"',
      },
      {
        label: "First private Cybercab delivery",
        value: "December 23, 2026",
        note: "Matt Holm, Austin",
      },
      {
        label: "Cybercab price",
        value: "$29,990",
        note: "Plus a required $299 monthly autonomy subscription",
      },
      {
        label: "Speed limit reported by Brownlee",
        value: "50 miles per hour",
        note: "He said he was told at delivery that the car avoids highways and doesn't go over 50 mph",
      },
      {
        label: "Estimated U.S. traffic deaths, 2025",
        value: "36,640",
        note: "NHTSA; record low; 39,254 in 2024",
      },
      {
        label: "Crashes with driver assigned the critical reason",
        value: "94%",
        note: "NHTSA National Motor Vehicle Crash Causation Survey",
      },
      {
        label: "Waymo miles with no human driver",
        value: "339.1 million",
        note: "Through September 2026; Waymo's own data, not Tesla's",
      },
      {
        label: "Waymo crash reductions",
        value: "84% fewer injury-causing; 95% fewer serious injury or worse",
        note: "Waymo's own data compared with human drivers; IIHS reported 68% fewer police-reportable crashes per mile on July 23, 2026",
      },
      {
        label: "Chattanooga federal grant",
        value: "$25 million",
        note: "Autonomous buses and a learning lab",
      },
      {
        label: "U.S. metro areas",
        value: "26",
        note: "Waymo or Tesla Robotaxi carrying the public, announced, or preparing; Robotaxi Report, as of December 28, 2026",
      },
    ],
    asOf: "2026-12-29",
    sources: [
      {
        label:
          "Marques Brownlee on X, The state of the third privately owned Cybercab; caption and eight-minute walkthrough",
        url: "https://x.com/MKBHD/status/2138068379009491227",
      },
      {
        label:
          "Not a Tesla App, October 2024 bet; price and required subscription; expected pickup in personal deliveries and more open ordering",
        url: "https://www.notateslaapp.com/news/5273/musk-says-mkbhd-has-his-tesla-cybercab-time-to-shave",
      },
      {
        label:
          "Not a Tesla App, First private Cybercab delivered to Matt Holm in Austin",
        url: "https://www.notateslaapp.com/news/5245/tesla-makes-history-with-first-personal-cybercab-delivery",
      },
      {
        label:
          "TechCrunch, Price; private Cybercabs restricted to approved Tesla robotaxi areas",
        url: "https://techcrunch.com/2026/12/23/tesla-delivers-its-first-cybercab-to-a-private-customer/",
      },
      {
        label: "NHTSA, 2025 early estimate and 2024 annual traffic fatalities",
        url: "https://www.nhtsa.gov/press-releases/traffic-deaths-2025-early-estimates-2024-annual",
      },
      {
        label:
          "NHTSA National Motor Vehicle Crash Causation Survey, Critical reason assigned to the driver in 94% of crashes",
        url: "https://www.govinfo.gov/app/details/GOVPUB-TD8-PURL-gpo172313",
      },
      {
        label:
          "Waymo Safety Impact, Waymo's own rider-only mileage through September 2026 and crash comparisons",
        url: "https://waymo.com/safety/impact/",
      },
      {
        label:
          "Insurance Institute for Highway Safety, Waymo driverless vehicles and police-reportable crashes",
        url: "https://www.iihs.org/news/detail/waymos-driverless-cars-crash-less-often-than-people",
      },
      {
        label:
          "NHTSA, Audit Query into Tesla's Cybercab self-certification; rulemakings",
        url: "https://www.nhtsa.gov/press-releases/investigation-tesla-cybercab-self-certification",
      },
      {
        label: "Recall Gazette, Cybercab audit still listed as open",
        url: "https://recallgazette.com/investigations/aq26002",
      },
      {
        label:
          "hklaw.com, U.S. Department of Transportation national strategy for automated vehicles, fiscal years 2026-2030, released September 3, 2026",
        url: "https://www.hklaw.com/en/insights/publications/2026/09/the-road-ahead-for-driverless-vehicles-dot-unveils-av-5",
      },
      {
        label:
          "Chattanoogan, Chattanooga transit agency federal grant for autonomous buses and a learning lab",
        url: "https://www.chattanoogan.com/2026/9/3/522914/CARTA-To-Have-Driver-Less-Shuttle-Buses.aspx",
      },
      {
        label:
          "Robotaxi Report, Secondary tracker; 26 U.S. metro areas as of December 28, 2026",
        url: "https://robotaxireport.com/cities/",
      },
    ],
  },
  ABFYUYvoQWo: {
    directAnswer:
      "On Thursday, December 31, 2026, Tesla posted a video of Optimus Gen 3 robots playing soccer, carrying a couch, and sorting groceries, and said everything shown was autonomous, with no one remotely controlling the robots. Tesla began early production of Optimus in Fremont, California, in October 2026. As of December 31, 2026, Tesla has announced no sale price and no rental rate, and we found no Tesla spec sheet for Optimus Gen 3. Tesla's delivery timelines are projections, not promises.",
    keyNumbers: [
      {
        label: "Tesla Optimus Gen 3 video",
        value: "December 31, 2026",
        note: "Tesla says everything shown is autonomous with no teleoperation; not independently verified",
      },
      {
        label: "Early production announced",
        value: "October 21, 2026",
        note: "Fremont, California",
      },
      {
        label: "Sale price or rental rate",
        value: "Not announced",
        note: "As of December 31, 2026; not available for sale",
      },
      {
        label: "Official Optimus Gen 3 spec sheet",
        value: "None found",
        note: "As of December 31, 2026",
      },
      {
        label: "Projected weekly production",
        value: "20,000 robots a week",
        note: "Projection, not a promise; Elon Musk on October 21, 2026, for the end of 2027",
      },
      {
        label: "Projected scale",
        value: "Roughly Q4 2027",
        note: "Projection, not a promise; Elon Musk in early December 2026",
      },
      {
        label: "Projected deliveries outside Tesla",
        value: "Around the end of 2027",
        note: "Projection, not a promise; no firm schedule confirmed",
      },
    ],
    asOf: "2026-12-31",
    sources: [
      {
        label:
          "Tesla on X, December 31, 2026, Optimus Gen 3 post and demonstration video",
        url: "https://x.com/Tesla/status/2138675713834365309",
      },
      {
        label: "Forbes, December 31, 2026, Tesla shows Optimus Gen 3",
        url: "https://www.forbes.com/sites/johnkoetsier/2026/12/31/tesla-finally-shows-optimus-gen-3-soccer-sofas-and-sorting-groceries/",
      },
      {
        label:
          "Teslarati, December 31, 2026, report on the Optimus Gen 3 demonstration",
        url: "https://www.teslarati.com/tesla-optimus-gen-3-autonomous/",
      },
      {
        label:
          "TechCrunch, October 21, 2026, Tesla starts Optimus robot production in California",
        url: "https://techcrunch.com/2026/10/21/tesla-stars-optimus-robot-production-in-california-as-profit-falls-43/",
      },
      {
        label: "Not a Tesla App, December 4, 2026, Tesla shareholder meeting recap",
        url: "https://www.notateslaapp.com/news/5131/2026-tesla-shareholder-meeting-recap-optimus-fsd-cybercab-more",
      },
      {
        label: "Not a Tesla App, October 22, 2026, Tesla begins Optimus production",
        url: "https://www.notateslaapp.com/news/4866/tesla-officially-begins-optimus-robot-production",
      },
      {
        label:
          "Volts & Bots, Musk remarks at the Baron Investment Conference, November 6, 2026",
        url: "https://voltsandbots.com/optimus/tesla-optimus-production-fremont-deliveries-2027",
      },
      {
        label:
          "Ashok Elluswamy on X, December 31, 2026, Optimus 3 and planned deployments",
        url: "https://x.com/aelluswamy/status/2138713381699715213",
      },
      {
        label:
          "The Dad Ledger, Episode 36, December 31, 2026, four signals and five family preparation steps",
        url: "https://youtu.be/ABFYUYvoQWo",
      },
    ],
  },
  "4V4CFtoBgZU": {
    directAnswer:
      "Early Monday, December 28, 2026, the United States struck Cuba, an island about 90 miles from Florida. Both governments confirm the strike. President Trump called it a precision strike on a military facility and naval shipyard in the Port of Havana that he said was tied to Cuba's drone and missile program. Cuba's President Miguel Díaz-Canel called it limited but completely unjustified, said one person was injured, and denied that Cuba has offensive weapons aimed at the U.S. Cuba later cut diplomatic relations with the United States. In early Monday trading, oil briefly spiked and then stabilized, and AAA's national average for regular gas was slightly lower than on Sunday, December 27, 2026. This is a developing story; facts as of the morning of Monday, December 28, 2026 (Mountain Time). Education, not financial advice.",
    keyNumbers: [
      {
        label: "Distance from Florida",
        value: "About 90 miles",
        note: "BBC",
      },
      {
        label: "U.S. start time",
        value: "2:00 AM Eastern (midnight Mountain)",
        note: "U.S. officials cited by CBS News, via BBC",
      },
      {
        label: "Cuban start time",
        value: "Approximately 3:10 AM",
        note: "Cuban government statement; about one hour later if Havana local time, unexplained",
      },
      {
        label: "Bombs dropped",
        value: "32",
        note: "President Trump, in calls with reporters",
      },
      {
        label: "Warehouses hit",
        value: "Four",
        note: "President Trump, per POLITICO",
      },
      {
        label: "Injured",
        value: "One person",
        note: "Cuban account; not independently confirmed",
      },
      {
        label: "Brent crude",
        value: "$90.61, down 0.21%",
        note: "Reuters, 8:02 AM Eastern, December 28, 2026",
      },
      {
        label: "S&P 500 futures",
        value: "Down 0.6%",
        note: "Associated Press, early Monday",
      },
      {
        label: "AAA national average, regular gas",
        value: "About $3.33",
        note: "$3.3348 on December 28, 2026, vs $3.3413 on December 27, 2026",
      },
    ],
    asOf: "2026-12-28",
    sources: [
      {
        label:
          "President Trump, Truth Social statement, December 28, 2026 (via The Kobeissi Letter on X)",
        url: "https://x.com/KobeissiLetter/status/2137457587595481177",
      },
      {
        label: "Defense Secretary Pete Hegseth on X, December 28, 2026",
        url: "https://x.com/PeteHegseth/status/2137452257545207871",
      },
      {
        label: "Cuban President Miguel Díaz-Canel on X, December 28, 2026",
        url: "https://x.com/DiazCanelB/status/2137504816989352413",
      },
      {
        label:
          "Cuban Foreign Minister Bruno Rodríguez, government declaration on X, December 28, 2026",
        url: "https://x.com/BrunoRguezP/status/2137511466265690124",
      },
      {
        label: "Associated Press, US strikes Cuba, December 28, 2026",
        url: "https://www.the-journal.com/articles/associated-press/trump-says-us-has-launched-strikes-on-cubas-drone-and-missile-program/",
      },
      {
        label: "BBC News, Why has the US struck Cuba, December 28, 2026",
        url: "https://www.bbc.co.uk/news/articles/ckz66p2x3lzeo",
      },
      {
        label:
          "El País English, How Trump's precision strike on Cuba unfolded, December 28, 2026",
        url: "https://english.elpais.com/international/2026-12-28/how-trumps-precision-strike-on-cuba-unfolded-f-35-fighter-jets-and-32-bombs-dropped-on-havana-port.html",
      },
      {
        label: "The Guardian live blog, December 28, 2026",
        url: "https://www.theguardian.com/us-news/live/2026/dec/28/cuba-strike-attack-us-trump-administration-live-updates",
      },
      {
        label: "POLITICO, Trump says Cuba is ready to talk, December 28, 2026",
        url: "https://www.politico.com/news/2026/12/28/trump-says-cuba-is-ready-to-talk-following-u-s-military-strikes-01228210",
      },
      {
        label:
          "Reuters via The Globe and Mail, oil futures stabilize, December 28, 2026",
        url: "https://www.theglobeandmail.com/business/article-oil-futures-stabilize-after-brief-surge-from-us-strike-on-cuba/",
      },
      {
        label: "Associated Press via WCVB, US futures slip, December 28, 2026",
        url: "https://www.wcvb.com/article/stocks-us-cuba-strike/74801357",
      },
      {
        label:
          "The National, Dollar gains and stocks falter, December 28, 2026",
        url: "https://www.thenationalnews.com/business/markets/2026/12/28/dollar-gains-and-stocks-falter-as-us-strike-on-cuba-rattles-investor-sentiment/",
      },
      {
        label: "Investing.com, Treasury yields hold above 5%, December 28, 2026",
        url: "https://ca.investing.com/news/stock-market-news/euro-yields-ease-off-3week-highs-as-tech-friction-and-softer-oil-buoy-5029272",
      },
      {
        label: "AAA Fuel Prices, December 28, 2026",
        url: "https://gasprices.aaa.com/",
      },
    ],
  },
  "-UKjPJjOPrQ": {
    directAnswer: "In the late 1920s, an ordinary American could buy stock by putting down typically just 10% of the price and borrowing the rest. Then the Dow fell 89% from its peak. For families who had borrowed heavily, kept no cash cushion, and were forced to sell, the damage lasted for years. The three rules that survived, as Dad Ledger principles, are: keep a cash buffer, avoid high-interest leverage, and own steadily. Past market history is not a prediction; not financial advice.",
    keyNumbers: [
      {
        label: "Margin buying, late 1920s",
        value: "Typically 10% down",
        note: "The rest borrowed; stocks as collateral",
      },
      {
        label: "Dow peak",
        value: "381.17",
        note: "September 3, 1929",
      },
      {
        label: "Black Monday / Black Tuesday",
        value: "Down nearly 13% / nearly 12%",
        note: "October 28 and 29, 1929",
      },
      {
        label: "Dow trough",
        value: "41.22",
        note: "July 8, 1932; 89% below its peak",
      },
      {
        label: "Banks suspended, 1930-1933",
        value: "About 9,100",
        note: "Before federal deposit insurance",
      },
      {
        label: "FDIC insurance today",
        value: "At least $250,000",
        note: "At insured banks",
      },
      {
        label: "Dow price recovery",
        value: "November 1954",
        note: "About 25 years after the peak",
      },
      {
        label: "Dow with dividends reinvested",
        value: "1944",
        note: "About a decade sooner",
      },
      {
        label: "Regulation T",
        value: "October 1934",
        note: "Margin requirements",
      },
    ],
    asOf: "2026-12-22",
    sources: [
      {
        label: "Federal Reserve History, Stock Market Crash of 1929",
        url: "https://www.federalreservehistory.org/essays/stock-market-crash-of-1929",
      },
      {
        label: "Federal Reserve History, Banking Panics of 1931-33",
        url: "https://www.federalreservehistory.org/essays/banking-panics-1931-33",
      },
      {
        label: "FDIC history, 1930-1939",
        url: "https://www.fdic.gov/history/1930-1939",
      },
      {
        label: "FDIC, deposit insurance",
        url: "https://www.fdic.gov/resources/deposit-insurance",
      },
      {
        label: "Federal Reserve Board, Regulation T background",
        url: "https://www.federalreserve.gov/frrs/regulations/background-and-summary-of-regulation-t.htm",
      },
      {
        label: "Jason Zweig (WSJ) via Ritholtz, Total Return versus Price Only",
        url: "https://ritholtz.com/2019/11/total-return-versus-price/",
      },
      {
        label: "Robert Shiller stock market data",
        url: "http://www.econ.yale.edu/~shiller/data.htm",
      },
    ],
  },
  "boU_vijyLLg": {
    directAnswer: "The \"silent tax\" isn't a government tax. It's the wealth your family never builds, because ordinary bills quietly take the money first. The average new-car loan payment is $773 a month (Experian, Q3 2026); invested monthly for 10 years at an illustrative 7%, it could grow to about $133,795. Add credit card interest, home insurance creep and idle cash, and small leaks can compound into six figures over 10 to 15 years. Not financial advice.",
    keyNumbers: [
      {
        label: "Average new-car loan payment",
        value: "$773 a month",
        note: "Experian, Q3 2026",
      },
      {
        label: "Average used-car loan payment",
        value: "$551 a month",
        note: "Experian, Q3 2026",
      },
      {
        label: "$773 a month at 7% for 10 years",
        value: "About $133,795",
        note: "Illustrative",
      },
      {
        label: "Credit card APR, accounts charged interest",
        value: "22.36%",
        note: "Federal Reserve G.19, August 2026",
      },
      {
        label: "Median credit card balance",
        value: "$3,100",
        note: "Families carrying a balance, SCF 2025",
      },
      {
        label: "Average home insurance",
        value: "About $3,012 a year",
        note: "Rose 12% in 2025",
      },
      {
        label: "FDIC national average savings rate",
        value: "0.43%",
        note: "December 2026",
      },
      {
        label: "Top high-yield savings",
        value: "Up to 4.60% APY",
        note: "Bankrate, December 22, 2026",
      },
      {
        label: "Illustrative four-leak household",
        value: "About $333 a month",
        note: "About $106,000 in 15 years at 7%, illustrative",
      },
    ],
    asOf: "2026-12-22",
    sources: [
      {
        label: "Experian, State of the Automotive Finance Market Q3 2026",
        url: "https://us-preview.experian.com/content/dam/noindex/na/us/automotive/finance-trends/2026/experian-safm-q3-2026.pdf",
      },
      {
        label: "Federal Reserve G.19, Terms of Credit",
        url: "https://www.federalreserve.gov/releases/g19/current/default.htm",
      },
      {
        label: "Federal Reserve, Survey of Consumer Finances 2025",
        url: "https://www.federalreserve.gov/publications/files/scf26.pdf",
      },
      {
        label: "FDIC national average savings rate via FRED",
        url: "https://fred.stlouisfed.org/series/SNDR",
      },
      {
        label: "Bankrate, best high-yield savings accounts of December 2026",
        url: "https://www.bankrate.com/banking/savings/best-high-yield-interests-savings-accounts/",
      },
      {
        label: "U.S. Treasury daily bill rates",
        url: "https://home.treasury.gov/resource-center/data-chart-center/interest-rates/TextView?type=daily_treasury_bill_rates",
      },
      {
        label: "Insurify, home insurance rates in the first half of 2026",
        url: "https://insurify.com/homeowners-insurance/insights/rates-increase-first-half-2026/",
      },
      {
        label: "Insurify, average cost of car insurance, December 2026",
        url: "https://insurify.com/car-insurance/average-car-insurance-cost/",
      },
    ],
  },
  "pV_wdU7o1FU": {
    directAnswer: "Your child's 2 SpaceX shares in a Trump Account, with a certificate value of $308, won't make them rich on their own, and that's the point. What they can do is flip a switch from passive consumer to hands-on owner and builder. The episode gives a 20-minute quarterly Launch Night ritual, questions for ages 5-8, 9-12 and 13-17, a failure debrief, four low-cost builder tracks and five rules for a builder's home. Not financial advice.",
    keyNumbers: [
      {
        label: "Kids' SpaceX shares",
        value: "2 shares, certificate value $308",
        note: "2 x the $154.00 SPCX close on Friday, December 18, 2026",
      },
      {
        label: "2 shares alone at 7%",
        value: "About $1,041 in 18 years; about $2,345 in 30 years",
        note: "Illustrative math, not a prediction",
      },
      {
        label: "Launch Night",
        value: "20 minutes, once a quarter",
        note: "A replay works if there's no live launch",
      },
      {
        label: "Booster 23 catch, Flight 16",
        value: "About 6.5 minutes after liftoff",
      },
      {
        label: "Ship 43 payload",
        value: "24 Starlink V3 satellites",
      },
      {
        label: "Ship 43 in orbit before return",
        value: "About 21 hours",
      },
      {
        label: "Ship 43 catch",
        value: "About 22.5 hours after liftoff",
      },
      {
        label: "Builder tracks / home rules",
        value: "4 tracks, 5 rules",
      },
      {
        label: "Tinker bin budget",
        value: "Maybe around $30",
        note: "A suggestion",
      },
    ],
    asOf: "2026-12-23",
    sources: [
      {
        label: "The College Investor, December 21, 2026",
        url: "https://thecollegeinvestor.com/96173/spacex-shares-arrive-trump-accounts/",
      },
      {
        label: "Ep25, Starship Flight 16 Booster Catch",
        url: "https://youtu.be/cKBjxCr8Rgc",
      },
      {
        label: "SpaceX on X, after about 21 hours in orbit",
        url: "https://x.com/SpaceX/status/2135446308127203414",
      },
      {
        label: "SpaceX on X, Ship 43 reentry",
        url: "https://x.com/SpaceX/status/2135456917824696570",
      },
      {
        label: "SpaceX on X, Mechazilla catches Starship!",
        url: "https://x.com/SpaceX/status/2135462114399494413",
      },
      {
        label: "SpaceX on X, first full recovery back on the launch pad",
        url: "https://x.com/SpaceX/status/2135462210201907359",
      },
      {
        label: "IRS, IRA contribution limits",
        url: "https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-ira-contribution-limits",
      },
      {
        label: "Companion post: Raise a Builder",
        url: "https://www.dadledger.com/blog/raise-a-builder-spacex-ownership-part-3",
      },
    ],
  },
  "N0iNvHJa10U": {
    directAnswer: "Tesla is more than a car company, but cars still pay most of the bills. In Q3 2026, about 73% of Tesla's $28.05 billion in revenue came from the auto business, with services and other at about 16% and energy at about 10%. Over the last four quarters Tesla earned about $3.22 billion in net income; at the December 22, 2026 close of $392.16 it was valued at about $1.55 trillion, so each share represented about $26 of yearly revenue and about 81 cents of yearly profit. The rest of the price rests on bets like Robotaxi, Optimus and chips. Education, not financial advice.",
    keyNumbers: [
      {
        label: "Q3 2026 revenue",
        value: "$28.05 billion",
        note: "Automotive about 73%, services and other about 16%, energy about 10%",
      },
      {
        label: "Vehicles delivered",
        value: "486,532",
        note: "Q3 2026; 464,391 produced",
      },
      {
        label: "Active paid FSD subscriptions",
        value: "1.74 million",
        note: "Q3 2026; FSD Supervised requires active driver supervision",
      },
      {
        label: "Supercharger stations",
        value: "8,904",
        note: "84,465 connectors, end of Q3 2026",
      },
      {
        label: "Storage deployed",
        value: "13.7 GWh",
        note: "Q3 2026; 36.0 GWh through Q3 2026",
      },
      {
        label: "Cumulative unsupervised Robotaxi miles",
        value: "Nearly 2 million",
        note: "By the end of Q3 2026",
      },
      {
        label: "GAAP net income, last four quarters",
        value: "About $3.22 billion",
        note: "Revenue about $103.6 billion",
      },
      {
        label: "Market value",
        value: "About $1.55 trillion",
        note: "At the December 22, 2026 close of $392.16",
      },
      {
        label: "Per share, last four quarters",
        value: "About $26 revenue; about $0.81 profit",
        note: "Dad Ledger calculation",
      },
    ],
    asOf: "2026-12-22",
    sources: [
      {
        label: "Tesla Q3 2026 Update, Form 8-K Exhibit 99.1 (SEC)",
        url: "https://www.sec.gov/Archives/edgar/data/1318605/000162828026066738/exhibit9914.htm",
      },
      {
        label: "Tesla Form 10-Q, Q3 2026 (SEC)",
        url: "https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm",
      },
      {
        label: "Tesla Q3 2026 earnings call transcript",
        url: "https://stockanalysis.com/stocks/tsla/transcripts/712902-q3-2026/",
      },
      {
        label: "Elon Musk post on X, October 17, 2026",
        url: "https://x.com/elonmusk/status/2111683964721037767",
      },
      {
        label: "Tesla Shareholder Meeting 2026 transcript",
        url: "https://elonmuskarchive.org/video/tesla-shareholder-meeting-2026",
      },
      {
        label: "Drive Tesla, Optimus production line at Fremont",
        url: "https://driveteslacanada.ca/news/tesla-optimus-fremont-production-line-commissioned/",
      },
      {
        label: "TeslaNorth, Tesla reaffirms its next three Robotaxi cities",
        url: "https://teslanorth.com/2026/12/03/tesla-robotaxi-next-three-cities",
      },
      {
        label: "CBS Miami, Cybercab launch in Miami",
        url: "https://www.cbsnews.com/miami/news/tesla-cybercab-launch-miami-third-city-robotaxi-riders-county-officials-waymo/",
      },
      {
        label: "Tesla Form 8-K, December 7, 2026 (merger talks terminated)",
        url: "https://www.sec.gov/Archives/edgar/data/1318605/000162828026077532/tsla-20261207.htm",
      },
      {
        label: "Yahoo Finance, TSLA price history",
        url: "https://finance.yahoo.com/quote/TSLA/history/",
      },
    ],
  },
  "e9bYNmHOjzQ": {
    directAnswer: "Maybe someday, but not under the contract as written. Tesla delivered its first Cybercab to a private buyer on December 23, 2026, at $29,990 before taxes and fees, plus a required $299 monthly autonomy subscription. The personal-use agreement requires Tesla's written authorization before the car can earn on the Robotaxi network, Uber, delivery apps or rental platforms, and Tesla has published no revenue split. In illustrative math that assumes owner access Tesla has not opened, one Cybercab in the base case nets about $24,200 a year, five about $121,000, and ten about $242,000, before income tax; in the conservative case one car loses about $12,300 a year. Education, not financial advice.",
    keyNumbers: [
      {
        label: "Cybercab price",
        value: "$29,990",
        note: "Before taxes and fees",
      },
      {
        label: "Required autonomy subscription",
        value: "$299 a month",
        note: "After a free first month",
      },
      {
        label: "Tesla median fare per paid mile",
        value: "$3.38",
        note: "Rider receipts, 90 days to November 26, 2026",
      },
      {
        label: "Conservative, illustrative annual net",
        value: "1 car about -$12,300; 5 about -$62,000; 10 about -$123,000",
        note: "Before income tax",
      },
      {
        label: "Base, illustrative annual net",
        value: "1 car about $24,200; 5 about $121,000; 10 about $242,000",
        note: "Before income tax",
      },
      {
        label: "Upside, illustrative annual net",
        value: "1 car about $79,600; 5 about $398,000; 10 about $796,000",
        note: "Before income tax",
      },
      {
        label: "Base-case break-even",
        value: "About 46 paid miles a day",
        note: "One car; illustrative",
      },
      {
        label: "Public Tesla Robotaxi rides",
        value: "Nine cities",
        note: "As of December 26, 2026",
      },
      {
        label: "Customer cars joining Robotaxi network",
        value: "Around Q2 2027",
        note: "Tesla estimate, Q3 2026 earnings call",
      },
    ],
    asOf: "2026-12-26",
    sources: [
      {
        label: "The Verge, first private Cybercab delivery",
        url: "https://www.theverge.com/transportation/1062349/tesla-first-autonomous-cybercab-private-delivery-austin-mkbhd-bet",
      },
      {
        label: "Not a Tesla App, first personal Cybercab delivery",
        url: "https://www.notateslaapp.com/news/5245/tesla-makes-history-with-first-personal-cybercab-delivery",
      },
      {
        label: "CybercabTrackr, first private Cybercab delivery in Austin",
        url: "https://cybercabtrackr.com/news/first-private-cybercab-delivery/",
      },
      {
        label: "EVXL, first private Cybercab in Austin",
        url: "https://evxl.co/2026/12/23/tesla-first-private-cybercab-delivered-austin/",
      },
      {
        label: "TechTimes, Tesla lists no payout or insurance terms",
        url: "https://www.techtimes.com/articles/332570/20261214/tesla-robotaxi-owners-musk-says-ai4-cars-are-capable-tesla-lists-no-payout-insurance-terms.htm",
      },
      {
        label: "My Electric Sparks, Cybercab resale and buyback rules",
        url: "https://myelectricsparks.com/cybercab-ownership-rules-resale-buyback/",
      },
      {
        label: "EVXL, owner says home chargers do not work with Cybercab",
        url: "https://evxl.co/2026/12/26/tesla-cybercab-send-to-charge-supercharger/",
      },
      {
        label: "FSDriving, robotaxi cost per mile",
        url: "https://fsdriving.com/costs",
      },
      {
        label: "Show Real Cost, average 60-month new-car loan rate",
        url: "https://www.showrealcost.com/rates/new-car-loan-60-months",
      },
      {
        label: "DCFC Tracker, EV charging prices",
        url: "https://dcfctracker.com/ev-pricing",
      },
      {
        label: "AVwhere, where Tesla Robotaxi runs",
        url: "https://avwhere.com/operators/tesla/",
      },
      {
        label: "TechCrunch, first Cybercab to a private customer",
        url: "https://techcrunch.com/2026/12/23/tesla-delivers-its-first-cybercab-to-a-private-customer/",
      },
    ],
  },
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
