import type { FaqItem } from "@/lib/schema";
import { site } from "@/lib/site";

export const homeFaqs: FaqItem[] = [
  {
    question: "What is The Dad Ledger?",
    answer:
      "The Dad Ledger is a public site, YouTube channel, and podcast that explains money for dads in plain language: faith, family, fatherhood, and household decisions.",
  },
  {
    question: "Who hosts The Dad Ledger?",
    answer: `${site.host} hosts The Dad Ledger. ${site.bio}`,
  },
  {
    question: "Is The Dad Ledger financial advice?",
    answer:
      "No. The films, podcast, essays, and tools are educational. They are not personal financial, tax, investment, or legal advice.",
  },
  {
    question: "Where can I start?",
    answer:
      "Start with the latest episodes, the podcast, the blog essays, the free Bank of Dad Rate and Bill Audit at /rate-audit, or the Savings Yield Gap Calculator at /tools/savings-yield-gap-calculator.",
  },
];

export const aboutFaqs: FaqItem[] = [
  {
    question: "Who is Ryan Fields-Spack?",
    answer: `${site.bio} He hosts The Dad Ledger on YouTube (${site.handle}) and the podcast.`,
  },
  {
    question: "What does The Dad Ledger cover?",
    answer:
      "The Dad Ledger explains money for dads: faith, family, fatherhood, and the household decisions that come with them.",
  },
  {
    question: "Is this personal financial advice?",
    answer:
      "No. The Dad Ledger is educational. It is not personal financial, tax, investment, or legal advice.",
  },
];

export const episodesFaqs: FaqItem[] = [
  {
    question: "Where can I watch The Dad Ledger episodes?",
    answer:
      "Each episode page on this site embeds the film and links to YouTube. The full public channel is @TheDadLedger.",
  },
  {
    question: "Do episode pages include a short answer?",
    answer:
      "Recent companion episodes include a direct answer, key numbers from the film, and primary sources. Older uploads still have a dedicated page with the video and publish date.",
  },
];

export const podcastFaqs: FaqItem[] = [
  {
    question: "Where can I listen to The Dad Ledger podcast?",
    answer:
      "You can play recent episodes on this page or open the show on Spotify. The longer conversations cover the same household money topics as the YouTube channel.",
  },
  {
    question: "Who hosts the podcast?",
    answer: `${site.host} hosts The Dad Ledger podcast.`,
  },
];

export const blogFaqs: FaqItem[] = [
  {
    question: "What is on The Dad Ledger blog?",
    answer:
      "The blog holds reference essays that collect the dates, numbers, and sources behind recent episodes, written in plain language for dads.",
  },
  {
    question: "Are the essays financial advice?",
    answer:
      "No. The essays are educational. Compounding examples are illustrative math, not predictions or personal advice.",
  },
];

export const toolsFaqs: FaqItem[] = [
  {
    question: "What tools does The Dad Ledger offer?",
    answer:
      "The tools page lists the Savings Yield Gap Calculator and the Rate and Bill Check. Both are free educational tools for household money.",
  },
  {
    question: "Are the tools financial advice?",
    answer:
      "No. The calculators and checks are educational. They do not tell a family what to buy, sell, refinance, or move.",
  },
];

export const compoundingClockFaqs: FaqItem[] = [
  {
    question: "How does the compounding clock math work?",
    answer:
      "The opening comparison compounds a single $1,000 once a year. At an illustrative 7% real return, $1,000 left from birth to age 65 grows to $81,273, and $1,000 left from age 25 to age 65 grows to $14,974. That's 5.4 times larger, from 25 more years on the clock. In the calculator, the monthly habit is added through age 18, and the balance then keeps compounding, untouched, to ages 30 and 65. Every result is illustrative.",
  },
  {
    question: 'What does "real" versus "nominal" mean?',
    answer:
      'A real return is adjusted for inflation, so the result is in current purchasing power. A nominal return is not adjusted for inflation, so the dollar figure is bigger than what it will buy. The 5% Conservative and 7% Base presets are labeled real. The 10% Historical nominal preset is not. All three are illustrative assumptions, not predictions.',
  },
  {
    question: "What does the optional $1,000 Trump Account seed toggle represent?",
    answer:
      "It adds an optional, illustrative $1,000 starting amount, modeled on the one-time $1,000 Trump Account seed. It is on by default, and you can turn it off to see the monthly habit alone. Not every child qualifies for the real seed. The Dad Ledger's Trump Accounts guide says that if your child is a U.S. citizen born from 2025 through 2028, you can elect the one-time $1,000 seed. The toggle does not check eligibility or open an account.",
  },
  {
    question: "Why do contributions stop at 18?",
    answer:
      "The clock assumes the monthly habit runs through age 18 and then stops. From 18 to 65 is 47 more years, and the balance keeps compounding through those years without anything new added. That long stretch is where most of the growth comes from.",
  },
  {
    question: "Is this financial advice?",
    answer:
      "No. The clock shows illustrative compounding math so a dad can see how time changes the result. It does not predict a return, and it does not tell any family what to open, buy, or contribute. Education, not financial advice.",
  },
];

export const savingsYieldFaqs: FaqItem[] = [
  {
    question: "What does the Savings Yield Gap Calculator show?",
    answer:
      "It compares a current savings APY with a higher-yield APY and shows the first-year gap and the compounding gap over 1, 5, 10, or 18 years.",
  },
  {
    question: "Where do the default rates come from?",
    answer:
      "The 0.40% default is a round stand-in for a typical big-bank savings rate. The 4.25% default matches the top of the competitive high-yield range used in the Rate and Bill Check. A family's bank will differ.",
  },
  {
    question: "Is the calculator financial advice?",
    answer:
      "No. It is educational math. Rates change, and interest is generally taxable. Confirm the APY on the household statement.",
  },
];

export const rateAuditFaqs: FaqItem[] = [
  {
    question: "What is the Bank of Dad Rate and Bill Audit?",
    answer:
      "It is a free educational tool from The Dad Ledger. You can request the one-page printable, then use the Rate and Bill Check to list household rates and monthly bills and spot possible leaks.",
  },
  {
    question: "Do I need to upload bank statements?",
    answer:
      "No. The printable and the on-site check are built around numbers you already know, such as rates and monthly bills. You do not upload statements to this site.",
  },
  {
    question: "Is the audit financial advice?",
    answer:
      "No. The audit is educational only. It does not tell you what to buy, sell, refinance, or cancel. Consider a qualified advisor for your family's situation.",
  },
];

export const blogPostFaqs: Record<string, FaqItem[]> = {
  "your-kid-owns-spacex-now-2-shares": [
    {
      question: "When did SpaceX shares start landing in Trump Accounts?",
      answer:
        "On Monday, December 21, 2026, SpaceX shares started landing in claimed Trump Accounts. Parents' certificates show 2 shares of SpaceX valued at $308.00, based on the Friday, December 18, 2026 close of $154.00.",
    },
    {
      question: "How many SpaceX shares did eligible kids receive?",
      answer:
        "Two shares per child: one from SpaceX and one matched by Elon Musk, according to the reporting collected on this page.",
    },
    {
      question: "Is the compounding math a prediction?",
      answer:
        "No. The 7% and 15% figures on this page are illustrative math only, not a forecast and not financial advice.",
    },
  ],
  "spacex-100x-world-gdp-compounding": [
    {
      question: "What would 2 SpaceX shares be worth at 100x world GDP?",
      answer:
        "As a thought experiment only, 2 shares worth $308 today would equal about $1,885,033 at 100x world GDP before dilution. That is not a family financial plan.",
    },
    {
      question: "What is the grounded lesson from the episode?",
      answer:
        "Time plus a small habit. At 7% a year, 2 shares plus $25 a month reaches about $11,809 in 18 years and about $32,844 in 30 years. Illustrative math only.",
    },
  ],
  "spacex-shares-trump-accounts-app": [
    {
      question: "What changed on December 16, 2026?",
      answer:
        "SpaceX announced that Goldman Sachs is waiving a condition of Elon Musk's IPO lock-up, effective Friday, December 18, 2026, so he can contribute one Class A share to eligible claimed Trump Accounts.",
    },
    {
      question: "Was Tuesday, December 22, 2026 a confirmed delivery date?",
      answer:
        "No. Outlets read that date from Elon's \"most likely\" Tuesday post. Treasury and SpaceX had not confirmed it on this page's publication date.",
    },
  ],
  "starship-flight-16-double-catch-flywheel": [
    {
      question: "What was Starship Flight 16 trying to do?",
      answer:
        "Flight 16, with Booster 23 and Ship 43, was set up to try catching both halves of an orbital rocket back at the launch site and to deploy 24 Starlink V3 satellites. This page is the December 20, 2026 preview, published before the flight.",
    },
  ],
  "starship-flight-16-booster-catch": [
    {
      question: "What happened on Starship Flight 16 on December 21, 2026?",
      answer:
        "Starship Flight 16 lifted off from Starbase, and about six and a half minutes later SpaceX caught Super Heavy Booster 23. Ship 43 continued to orbit. This catch was the booster only.",
    },
  ],
  "starship-flight-16-ship-43-double-catch": [
    {
      question: "When did SpaceX catch Ship 43?",
      answer:
        "On Tuesday, December 22, 2026, SpaceX caught Ship 43 with the Starbase launch tower, about 22.5 hours after liftoff and one day after the same tower caught Booster 23.",
    },
    {
      question: "What did SpaceX say about the recovery?",
      answer:
        "SpaceX posted: \"This flight marks the first time an orbital launch vehicle was fully recovered back on the launch pad.\"",
    },
  ],
  "raise-a-builder-spacex-ownership-part-3": [
    {
      question: "Will 2 SpaceX shares make a child rich on their own?",
      answer:
        "No. Your child's 2 SpaceX shares in a Trump Account, with a certificate value of $308, won't make them rich on their own, and that's the point. What they can do is flip a switch from passive consumer to hands-on owner and builder.",
    },
    {
      question: "What is Launch Night?",
      answer:
        "Launch Night is a 20-minute quarterly ritual, or a session around any launch worth watching. A replay works if there's no live launch. The episode also gives questions for ages 5-8, 9-12 and 13-17, a failure debrief, four low-cost builder tracks and five rules for a builder's home.",
    },
  ],
  "100k-silent-tax-money-leaks": [
    {
      question: "What is the silent tax?",
      answer:
        "The \"silent tax\" isn't a government tax. It's the wealth your family never builds, because ordinary bills quietly take the money first.",
    },
    {
      question: "What is the average new-car loan payment?",
      answer:
        "The average new-car loan payment is $773 a month (Experian, Q3 2026). Invested monthly for 10 years at an illustrative 7%, it could grow to about $133,795. Not financial advice.",
    },
  ],
  "1929-crash-three-money-rules": [
    {
      question: "How could an ordinary American buy stock in the late 1920s?",
      answer:
        "In the late 1920s, an ordinary American could buy stock by putting down typically just 10% of the price and borrowing the rest. Then the Dow fell 89% from its peak.",
    },
    {
      question: "What three money rules survived from 1929?",
      answer:
        "The three rules that survived, as Dad Ledger principles, are: keep a cash buffer, avoid high-interest leverage, and own steadily. Past market history is not a prediction; not financial advice.",
    },
  ],
  "fednow-january-4-2027": [
    {
      question: "What is FedNow?",
      answer:
        "FedNow is the Federal Reserve's instant payment service. Participating banks and credit unions use it to send and receive money for their customers within seconds, at any time of day, every day of the year. Customers reach it through their own bank or credit union, if that institution offers it.",
    },
    {
      question: "What changes with FedNow on January 4, 2027?",
      answer:
        "Starting Monday, January 4, 2027, enrolled banks and credit unions can use intermediary banks to send and receive cross-border payments involving FedNow. FedNow carries only the U.S. part of those payments. The international part still moves through correspondent banks.",
    },
    {
      question: "Will my bank automatically offer FedNow international payments on January 4, 2027?",
      answer:
        "Not necessarily. Participation in FedNow is voluntary, and institutions must enroll to send or receive cross-border payments. The Federal Reserve Banks intend to keep cross-border participation optional until at least 2028. Ask your bank or credit union what it offers and what it charges.",
    },
    {
      question: "Is FedNow a digital currency, and does it use XRP?",
      answer:
        'No. The Federal Reserve says, "The FedNow Service is not related to a digital currency." The Federal Reserve\'s announcements and rules for the January 4, 2027, change do not mention blockchain or XRP. Ripple\'s payout guide lists FedNow as one way to pay out U.S. dollars, which means Ripple can use bank payment systems.',
    },
    {
      question: "Can I cancel a FedNow payment after it settles?",
      answer:
        "Treat a settled FedNow payment as final. The Federal Reserve describes settlement as final and irrevocable. Before sending money, confirm the recipient, and if someone claiming to be a family member urgently asks for money, call that family member at a number you already know.",
    },
  ],
  "mkbhd-cybercab-see-the-future": [
    {
      question: "What did Marques Brownlee say about his Tesla Cybercab?",
      answer:
        'On December 29, 2026, Marques Brownlee posted an eight-minute walkthrough of his Tesla Cybercab on X, with the caption "The state of the third privately owned Cybercab." He called the car "a fascinating glimpse into the future" and "a very obviously buggy, not really ready for regular people type of product."',
    },
    {
      question: "How much does a private Tesla Cybercab cost?",
      answer:
        "The Cybercab costs $29,990, plus a required $299 monthly autonomy subscription, according to Not a Tesla App and TechCrunch.",
    },
    {
      question: "Where can a private Cybercab operate?",
      answer:
        "TechCrunch reported on December 23, 2026, that private Cybercabs are restricted to areas approved for Tesla's robotaxi service, including Austin, Dallas, and Miami. Brownlee said he was told at delivery that his car intentionally avoids highways and doesn't go over 50 miles per hour.",
    },
    {
      question: "Do Waymo's safety results apply to the Tesla Cybercab?",
      answer:
        "No. The safety figures in this article come from Waymo's own data and from the Insurance Institute for Highway Safety's July 23, 2026, findings on Waymo. Tesla has not published a comparable safety study for privately owned Cybercabs.",
    },
    {
      question: "What should a family do as self-driving cars spread?",
      answer:
        "Learn how these systems work, encourage your kids' curiosity about robotics and software, keep building skills that travel well in your career, don't rush a vehicle purchase, and check in monthly with a few reliable sources, including the regulators themselves.",
    },
  ],
  "optimus-gen-3": [
    {
      question: "Is Optimus Gen 3 autonomous?",
      answer:
        'Tesla says so. In its December 31, 2026, post, Tesla wrote, "Everything you see is autonomous & no teleop, running fully based on the cameras & the AI compute on the bot itself." That claim has not been independently verified.',
    },
    {
      question: "How much does Optimus Gen 3 cost, and can families buy one?",
      answer:
        "As of December 31, 2026, Tesla has announced no sale price and no rental rate for Optimus. The fine print in Tesla's December 31, 2026, video says the product is not currently available for sale.",
    },
    {
      question: "What are the official specifications of Optimus Gen 3?",
      answer:
        "As of December 31, 2026, we found no Tesla spec sheet for Optimus Gen 3 giving an official height, weight, payload, runtime, or walking speed. Tesla's Ashok Elluswamy said Optimus 3 has many more degrees of freedom in the torso and hands, without giving a number.",
    },
    {
      question: "When will Tesla deliver Optimus to customers?",
      answer:
        "Tesla's projection, not a promise, is that deliveries to companies outside Tesla start around the end of 2027. Tesla has not confirmed a firm schedule. Ashok Elluswamy said Tesla plans to start with heavy work in manufacturing, construction, and mining before moving into people's homes.",
    },
    {
      question: "How can a family prepare for humanoid robots?",
      answer:
        "Learn how these machines work, encourage your kids' curiosity about robotics and coding, keep building skills that travel well in your career, don't plan your budget around a robot you can't buy, and check reliable sources monthly.",
    },
  ],
};

export const episodeFaqs: Record<string, FaqItem[]> = {
  ABFYUYvoQWo: blogPostFaqs["optimus-gen-3"],
  dJJXRErJwEc: blogPostFaqs["your-kid-owns-spacex-now-2-shares"],
  "0l-u4Hmyudk": blogPostFaqs["spacex-100x-world-gdp-compounding"],
  qTmoYc8J_00: blogPostFaqs["spacex-shares-trump-accounts-app"],
  LOO2gwvVM_E: blogPostFaqs["starship-flight-16-double-catch-flywheel"],
  cKBjxCr8Rgc: blogPostFaqs["starship-flight-16-booster-catch"],
  lI5PNVuKODM: blogPostFaqs["starship-flight-16-ship-43-double-catch"],
  pV_wdU7o1FU: blogPostFaqs["raise-a-builder-spacex-ownership-part-3"],
  boU_vijyLLg: blogPostFaqs["100k-silent-tax-money-leaks"],
  "-UKjPJjOPrQ": blogPostFaqs["1929-crash-three-money-rules"],
  "bddvoJ-Thk8": blogPostFaqs["mkbhd-cybercab-see-the-future"],
  F_G7bxlDMbA: blogPostFaqs["fednow-january-4-2027"],
};
