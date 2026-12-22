import type { Metadata } from "next";
import Link from "next/link";
import {
  SPACEX_DIRECT_ANSWER,
  SPACEX_FAQS,
  SPACEX_TRUMP_ACCOUNTS_DESCRIPTION,
  SPACEX_TRUMP_ACCOUNTS_PATH,
  SPACEX_TRUMP_ACCOUNTS_TITLE,
} from "@/data/spacex-trump-accounts";
import { serializeJsonLd } from "@/lib/json-ld";
import { pageMeta } from "@/lib/metadata";
import { site } from "@/lib/site";
import { canonicalUrl } from "@/lib/site-url";

export const metadata: Metadata = pageMeta({
  title: SPACEX_TRUMP_ACCOUNTS_TITLE,
  description: SPACEX_TRUMP_ACCOUNTS_DESCRIPTION,
  path: SPACEX_TRUMP_ACCOUNTS_PATH,
});

const pageUrl = canonicalUrl(SPACEX_TRUMP_ACCOUNTS_PATH);

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: SPACEX_TRUMP_ACCOUNTS_TITLE,
  description: SPACEX_TRUMP_ACCOUNTS_DESCRIPTION,
  datePublished: "2026-12-22",
  dateModified: "2026-12-22",
  author: {
    "@type": "Person",
    name: site.host,
    url: site.youtubeUrl,
  },
  publisher: {
    "@type": "Organization",
    name: site.name,
  },
  mainEntityOfPage: pageUrl,
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SPACEX_FAQS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: canonicalUrl("/"),
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Blog",
      item: canonicalUrl("/blog"),
    },
    {
      "@type": "ListItem",
      position: 3,
      name: SPACEX_TRUMP_ACCOUNTS_TITLE,
      item: pageUrl,
    },
  ],
};

export default function SpacexTrumpAccountsPage() {
  return (
    <article className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }}
      />

      <header className="max-w-2xl">
        <p className="kicker">Parent explainer</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
          {SPACEX_TRUMP_ACCOUNTS_TITLE}
        </h1>
        <p className="mt-4 text-ink-soft">
          As of <time dateTime="2026-12-22">December 22, 2026</time>
        </p>
      </header>

      <section className="note mt-8 max-w-2xl rounded-r-xl">
        <h2 className="kicker">Direct answer</h2>
        <p className="mt-2 text-lg leading-relaxed">{SPACEX_DIRECT_ANSWER}</p>
      </section>

      <div className="prose mt-10 text-lg leading-relaxed">
        <p>
          This page gathers the dates, the claiming steps, and the rules we
          already published with Episodes 20, 22, 23, 25, and 26. Confirmed
          facts are labeled as confirmed. Anything still moving is labeled as
          something to watch.
        </p>

        <h2>Confirmed dates</h2>
        <div className="blog-table-scroll">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>What happened</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>June 12, 2026</td>
                <td>SpaceX IPO, priced at $135 a share</td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>July 4, 2026</td>
                <td>Official Trump Accounts app full launch</td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>November 25, 2026</td>
                <td>
                  SpaceX announced one Class A share per currently active Trump
                  Account; Elon pledged to match
                </td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>December 6, 2026</td>
                <td>
                  About 11 million of 70 million created accounts claimed, per
                  Brad Gerstner
                </td>
                <td>Confirmed as reported</td>
              </tr>
              <tr>
                <td>December 14, 2026</td>
                <td>
                  First SpaceX shares landed: the Shotwell gift into about 2
                  million accounts of kids ages 11 to 17 in lower-income areas
                </td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>December 16, 2026</td>
                <td>
                  SpaceX announced the Goldman Sachs lock-up waiver so Elon
                  could contribute shares; SPCX closed at $147.21
                </td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>December 18, 2026</td>
                <td>The lock-up waiver took effect; SPCX closed at $154.00</td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>December 21, 2026</td>
                <td>
                  Two SpaceX shares started landing in claimed Trump Accounts,
                  valued at $308.00 on the certificates
                </td>
                <td>Confirmed</td>
              </tr>
              <tr>
                <td>December 22, 2026</td>
                <td>
                  Tuesday date outlets had read from Elon&apos;s &quot;most
                  likely&quot; post. Shares had already started landing the day
                  before.
                </td>
                <td>Earlier date was not confirmed in advance</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2>What parents should watch for</h2>
        <ul>
          <li>
            Whether your child&apos;s claimed account shows the certificate for
            2 shares.
          </li>
          <li>
            Monthly batches for newly claimed eligible kids born on or before
            December 31, 2026.
          </li>
          <li>
            SpaceX&apos;s official definition of &quot;currently active&quot;
            for any later company share.
          </li>
          <li>
            Whether children born in 2027 or 2028 are covered by any later Elon
            gift, and the schedule for his yearly-share pledge. No published
            schedule yet.
          </li>
        </ul>

        <h2>If the shares are not in the account yet</h2>
        <ol>
          <li>
            Claim the account in the official Trump Accounts app or at
            TrumpAccounts.gov. Treasury opened accounts automatically for most
            eligible children, but a parent or guardian has to claim them.
          </li>
          <li>
            If your child is a U.S. citizen born from 2025 through 2028, elect
            the one-time $1,000 seed if you have not already.
          </li>
          <li>
            Check the app again after claiming. Newly claimed eligible kids are
            scheduled for monthly batches.
          </li>
          <li>
            Use only the official app. Treasury will never ask for your
            password or a verification code. Help line: 1-866-USA-4547.
          </li>
        </ol>

        <h2>Rules that still apply after the shares land</h2>
        <ul>
          <li>
            Donated shares generally stay locked for five years, or until
            December 31 of the year the child turns 17, whichever comes first.
          </li>
          <li>
            Because the shares were a gift, the starting cost is generally
            treated as zero, so a later withdrawal is generally taxed like
            paycheck income.
          </li>
          <li>
            Family contributions are cash. That cash goes into SPYM, the
            account&apos;s S&amp;P 500 index fund. You cannot use it to buy more
            SpaceX shares.
          </li>
          <li>
            SPCX has traded between $104.83 and $225.64 since the IPO. Two
            shares can rise or fall. The holding rule means no selling on a
            dip.
          </li>
        </ul>

        <h2>FAQ</h2>
        {SPACEX_FAQS.map((item) => (
          <details
            className="rounded-2xl border border-line bg-white px-5 py-4"
            key={item.question}
          >
            <summary className="cursor-pointer font-semibold">
              {item.question}
            </summary>
            <p className="mt-3 text-base leading-relaxed text-ink-soft">
              {item.answer}
            </p>
          </details>
        ))}

        <h2>Read the episode notes</h2>
        <ul>
          <li>
            <Link href="/blog/spacex-shares-trump-accounts-app">
              SpaceX Shares for Kids: What Changed on December 16, 2026
            </Link>{" "}
            (Ep20 companion). Episode:{" "}
            <Link href="/episodes/qTmoYc8J_00">Claim this before the shares drop</Link>
          </li>
          <li>
            <Link href="/blog/your-kid-owns-spacex-now-2-shares">
              Your Kid Owns SpaceX Now: 2 shares and the compounding math
            </Link>{" "}
            (Ep22). Episode:{" "}
            <Link href="/episodes/dJJXRErJwEc">Your Kid Owns SpaceX Now</Link>
          </li>
          <li>
            <Link href="/blog/spacex-100x-world-gdp-compounding">
              If SpaceX Hit 100x World GDP, What Are 2 Shares Worth?
            </Link>{" "}
            (Ep23). Episode:{" "}
            <Link href="/episodes/0l-u4Hmyudk">100x world GDP thought experiment</Link>
          </li>
          <li>
            <Link href="/blog/starship-flight-16-booster-catch">
              Starship Flight 16 booster catch
            </Link>{" "}
            (Ep25). Episode:{" "}
            <Link href="/episodes/cKBjxCr8Rgc">Booster catch breakdown</Link>
          </li>
          <li>
            <Link href="/blog/starship-flight-16-ship-43-double-catch">
              Ship 43 caught on December 22, 2026
            </Link>{" "}
            (Ep26). Episode:{" "}
            <Link href="/episodes/lI5PNVuKODM">Ship 43 came home</Link>
          </li>
        </ul>

        <h2>Primary sources already cited on this site</h2>
        <ul>
          <li>
            <a href="https://www.cnbc.com/2026/12/21/spacex-trump-accounts.html">
              CNBC, December 21, 2026: shares hit Trump Accounts on Monday
            </a>
          </li>
          <li>
            <a href="https://thecollegeinvestor.com/96173/spacex-shares-arrive-trump-accounts/">
              The College Investor, December 21, 2026: 2 shares valued at
              $308.00
            </a>
          </li>
          <li>
            <a href="https://www.teslarati.com/spacex-shares-arrive-in-kids-trump-accounts-musk-says-more-on-the-way/">
              Teslarati, December 21, 2026: monthly batches for newly claimed
              kids
            </a>
          </li>
          <li>
            <a href="https://www.prnewswire.com/news-releases/spacex-announces-lock-up-waiver-for-elon-musks-contribution-of-class-a-shares-to-trump-accounts-302970153.html">
              SpaceX lock-up waiver, December 16, 2026
            </a>
          </li>
          <li>
            <a href="https://trumpaccounts.gov/news/trump-accounts-receive-first-spacex-shares/">
              TrumpAccounts.gov, December 14, 2026: first Shotwell shares
            </a>
          </li>
        </ul>

        <hr />
        <p>
          <strong>Keep your own household ledger tight.</strong> If you are
          looking for leaks in monthly bills and savings rates, try the free{" "}
          <Link href="/rate-audit">Rate &amp; Bill Check</Link>, or run the
          numbers on cash sitting in a low-yield account with the{" "}
          <Link href="/tools/savings-yield-gap-calculator">
            Savings Yield Gap Calculator
          </Link>
          .
        </p>
        <p>
          <em>
            Educational only. This page is general information for families, not
            financial, investment or tax advice. Share values are snapshots, not
            predictions or promises. The Bank of Dad is closed. Go hug your
            kids.
          </em>
        </p>
      </div>
    </article>
  );
}
