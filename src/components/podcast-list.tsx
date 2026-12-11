import { formatPublishedDate } from "@/lib/format";
import type { PodcastEpisode } from "@/lib/feeds";

export function PodcastList({ episodes }: { episodes: PodcastEpisode[] }) {
  return (
    <ol className="divide-y divide-line border-y border-line">
      {episodes.map((episode) => (
        <li key={episode.id} id={`episode-${episode.id}`} className="py-8">
          <article>
            <p className="kicker">
              <time dateTime={episode.publishedAt}>
                {formatPublishedDate(episode.publishedAt)}
              </time>
              {episode.duration ? ` · ${episode.duration}` : ""}
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight">
              {episode.title}
            </h3>
            {episode.excerpt ? (
              <p className="mt-3 max-w-3xl text-ink-soft">{episode.excerpt}</p>
            ) : null}
            {episode.audioUrl ? (
              <audio
                className="mt-4 w-full max-w-xl"
                controls
                preload="none"
                src={episode.audioUrl}
                aria-label={`Play ${episode.title}`}
              />
            ) : null}
          </article>
        </li>
      ))}
    </ol>
  );
}
