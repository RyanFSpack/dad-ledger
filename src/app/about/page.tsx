import type { Metadata } from "next";
import Link from "next/link";
import { AeoSummary } from "@/components/aeo-summary";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { FaqSection } from "@/components/faq-section";
import { JsonLd } from "@/components/json-ld";
import { aboutFaqs } from "@/data/page-faqs";
import { pageMeta } from "@/lib/metadata";
import {
  breadcrumbSchema,
  faqPageSchema,
  profilePageSchema,
} from "@/lib/schema";
import { site } from "@/lib/site";

const ABOUT_TITLE = "About Ryan Fields-Spack, Host of The Dad Ledger Show";
const ABOUT_DESCRIPTION =
  "Ryan Fields-Spack hosts The Dad Ledger. He has 27 years in EMS, fire, emergency, and crisis work, 13 as a paramedic, former Aurora Fire Captain.";

export const metadata: Metadata = pageMeta({
  title: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  path: "/about",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd data={profilePageSchema()} />
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={faqPageSchema(aboutFaqs)} />

      <Breadcrumbs items={crumbs} />
      <p className="kicker mt-6">About</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        About {site.host}
      </h1>

      <AeoSummary
        answer="Ryan Fields-Spack hosts The Dad Ledger. He has 27 years in EMS, fire, emergency, and crisis management, 13 of them as a paramedic. He is a former Aurora Fire Captain and ran the EMT Basic program at Community College of Aurora. The show explains money for dads. It is education, not personal financial advice."
        takeaways={[
          "27 years in EMS, fire, emergency, and crisis management.",
          "13 of those years as a paramedic.",
          "Former Aurora Fire Captain; ran the EMT Basic program at Community College of Aurora.",
        ]}
      />

      <div className="mt-8 max-w-2xl space-y-5 text-lg leading-relaxed">
        <p>{site.bio}</p>
        <p>
          {site.host} is a dad and the host of {site.name} on YouTube (
          {site.handle}). {site.name} explains money for dads: faith, family,
          fatherhood, and the household decisions that come with them.{" "}
          {site.motto}
        </p>
        <p>
          The films are on{" "}
          <a
            className="text-link font-semibold"
            href={site.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          . The longer conversations are on the{" "}
          <a
            className="text-link font-semibold"
            href={site.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            podcast
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          . Episode pages and essays live on this site, and the free household
          check is the{" "}
          <Link className="text-link font-semibold" href="/rate-audit">
            Rate and Bill Audit
          </Link>
          .
        </p>
        <p className="text-base text-ink-soft">
          Conversations about markets and money are for education. They are not
          financial, tax, investment, or legal advice.
        </p>
      </div>

      <FaqSection faqs={aboutFaqs} />
    </div>
  );
}
