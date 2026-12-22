import Image from "next/image";
import Link from "next/link";
import { formatPublishedDate } from "@/lib/format";
import type { YouTubeVideo } from "@/lib/feeds";

export function VideoCard({
  video,
  linkToEpisodePage = false,
}: {
  video: YouTubeVideo;
  linkToEpisodePage?: boolean;
}) {
  const published = formatPublishedDate(video.publishedAt);

  if (linkToEpisodePage) {
    return (
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
        <Link
          className="group flex flex-1 flex-col"
          href={`/episodes/${video.id}`}
        >
          <Image
            src={video.thumbnailUrl}
            alt={`Thumbnail for ${video.title}`}
            width={480}
            height={360}
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
            className="aspect-[4/3] w-full bg-paper object-cover"
          />
          <div className="flex flex-1 flex-col p-4 pb-2">
            <p className="kicker">
              <time dateTime={video.publishedAt}>{published}</time>
              {" · YouTube"}
            </p>
            <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight group-hover:text-accent">
              {video.title}
            </h3>
            <p className="mt-auto pt-4 text-sm font-semibold text-accent">
              View episode
            </p>
          </div>
        </Link>
        <div className="px-4 pb-4">
          <a
            className="text-link text-sm font-semibold text-ink-soft"
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white">
      <a
        className="group flex h-full flex-col"
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Image
          src={video.thumbnailUrl}
          alt={`Thumbnail for ${video.title}`}
          width={480}
          height={360}
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
          className="aspect-[4/3] w-full bg-paper object-cover"
        />
        <div className="flex flex-1 flex-col p-4">
          <p className="kicker">
            <time dateTime={video.publishedAt}>{published}</time>
            {" · YouTube"}
          </p>
          <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight group-hover:text-accent">
            {video.title}
          </h3>
          <p className="mt-auto pt-4 text-sm font-semibold text-accent">
            Watch on YouTube
            <span className="sr-only"> (opens in a new tab)</span>
          </p>
        </div>
      </a>
    </article>
  );
}
