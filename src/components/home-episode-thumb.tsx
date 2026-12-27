import Image from "next/image";
import type { YouTubeVideo } from "@/lib/feeds";

export function HomeEpisodeThumb({
  video,
  priority = false,
}: {
  video: YouTubeVideo;
  priority?: boolean;
}) {
  return (
    <Image
      src={video.thumbnailUrl}
      alt={`Thumbnail for ${video.title}`}
      width={480}
      height={360}
      sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
      className="aspect-[4/3] w-full bg-[#111827] object-cover"
      priority={priority}
    />
  );
}
