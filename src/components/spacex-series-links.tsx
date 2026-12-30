import Link from "next/link";
import {
  SPACEX_SERIES_HUB,
  SPACEX_SERIES_POSTS,
} from "@/data/spacex-series-links";

export function SpacexSeriesLinks({
  currentPath,
}: {
  currentPath: string;
}) {
  const links = [SPACEX_SERIES_HUB, ...SPACEX_SERIES_POSTS].filter(
    (item) => item.href !== currentPath,
  );

  return (
    <nav className="mt-8 max-w-2xl" aria-label="SpaceX shares series">
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
        {links.map((item) => (
          <li key={item.href}>
            <Link className="text-link font-semibold" href={item.href}>
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
