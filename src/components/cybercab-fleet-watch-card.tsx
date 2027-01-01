import Image from "next/image";
import {
  FLEET_EP32_VIDEO_TITLE,
  FLEET_WATCH_CARD_HREF,
  FLEET_WATCH_CARD_THUMB,
  FLEET_WATCH_CARD_TITLE,
} from "@/data/cybercab-fleet";

export function CybercabFleetWatchCard() {
  return (
    <article className="cf-watch-card">
      <a
        className="cf-watch-link"
        href={FLEET_WATCH_CARD_HREF}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          src={FLEET_WATCH_CARD_THUMB}
          alt={`Thumbnail for ${FLEET_EP32_VIDEO_TITLE}`}
          width={1280}
          height={720}
          sizes="(min-width: 960px) 420px, 100vw"
          className="cf-watch-thumb"
        />
        <span className="cf-watch-copy">
          <span className="cf-watch-title">{FLEET_WATCH_CARD_TITLE}</span>
          <span className="cf-watch-episode">{FLEET_EP32_VIDEO_TITLE}</span>
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </article>
  );
}
