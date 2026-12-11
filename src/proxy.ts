import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Old Kajabi tag URLs (/blog?tag=*) should land on /blog.
 * next.config redirects keep the request query, which would loop.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (url.pathname !== "/blog" || !url.searchParams.has("tag")) {
    return NextResponse.next();
  }

  url.searchParams.delete("tag");
  return NextResponse.redirect(url, 301);
}

export const config = {
  matcher: [
    {
      source: "/blog",
      has: [{ type: "query", key: "tag" }],
    },
  ],
};
