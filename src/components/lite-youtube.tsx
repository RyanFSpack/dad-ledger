"use client";

import Image from "next/image";
import { useState } from "react";

export function LiteYouTube({
  id,
  title,
  thumbnailUrl,
}: {
  id: string;
  title: string;
  thumbnailUrl?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const poster = thumbnailUrl ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-line bg-ink">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      ) : (
        <button
          type="button"
          aria-label={`Play video: ${title}`}
          onClick={() => setPlaying(true)}
          className="group relative block h-full w-full cursor-pointer"
        >
          <Image
            src={poster}
            alt={`Thumbnail for ${title}`}
            width={480}
            height={360}
            sizes="(min-width: 1024px) 896px, 100vw"
            className="h-full w-full object-cover"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-ink/20 transition-colors group-hover:bg-ink/35"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-accent text-white shadow-sm transition-transform group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="ml-1 h-7 w-7"
              >
                <path d="M8 5.14v14l11-7-11-7z" />
              </svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
