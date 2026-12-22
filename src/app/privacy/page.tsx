import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { pageMeta } from "@/lib/metadata";
import { breadcrumbSchema } from "@/lib/schema";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy for The Dad Ledger Public Website Pages",
  description:
    "How The Dad Ledger handles information on this website, including email forms, server logs, YouTube videos, podcast audio, and outbound links.",
  path: "/privacy",
  absoluteTitle: true,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Privacy", path: "/privacy" },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-14 sm:py-20">
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <Breadcrumbs items={crumbs} />
      <p className="kicker mt-6">Privacy</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
        Privacy
      </h1>
      <div className="prose mt-8 text-lg leading-relaxed">
        <p>
          {`${site.name} is a website about money for dads. ${site.host} hosts the show on YouTube (${site.handle}).`}
        </p>
        <h2>What this site is</h2>
        <p>
          {site.name} is a public website for the YouTube channel and the
          podcast. It explains money for dads. It does not sell products, and
          it does not ask you to create an account.
        </p>
        <h2>Email</h2>
        <p>
          This site does not run its own mailing list. If an email form is
          shown, it is the form connected for the show, and your email is
          submitted to that form. If the form says to subscribe on YouTube, this
          site is not asking for your email.
        </p>
        <h2>Logs</h2>
        <p>
          The host that serves this site may keep standard server logs, such as
          a browser type and the page requested, to keep the site running. This
          site does not use advertising cookies.
        </p>
        <h2>Videos, audio, and other sites</h2>
        <p>
          Video titles and thumbnails come from YouTube. Watching a film happens
          on YouTube. Podcast audio is loaded from the show&apos;s podcast host
          when you press play. Links to Spotify and{" "}
          <a href={site.dadKitCheckUrl}>Dad Kit Check</a> leave this site. Those
          sites have their own privacy practices.
        </p>
        <h2>Contact</h2>
        <p>
          Questions can go through the YouTube channel, {site.handle}.
        </p>
      </div>
    </div>
  );
}
