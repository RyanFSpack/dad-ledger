import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getAllYouTubeVideos,
  isShortTitle,
  mergeYouTubeArchive,
  youtubeArchive,
} from "@/lib/video-archive";

function buildAtomFeed(
  entries: Array<{ id: string; title: string; published: string }>,
): string {
  const items = entries
    .map(
      (entry) => `
  <entry>
    <yt:videoId>${entry.id}</yt:videoId>
    <title>${entry.title}</title>
    <link rel="alternate" href="https://www.youtube.com/watch?v=${entry.id}" />
    <published>${entry.published}</published>
  </entry>`,
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns:yt="http://www.youtube.com/xml/schemas/2015" xmlns="http://www.w3.org/2005/Atom">
  ${items}
</feed>`;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("youtubeArchive catalog", () => {
  it("contains all 128 videos (39 long-form, 89 shorts) and required Ep19–Ep36 IDs", () => {
    expect(youtubeArchive).toHaveLength(128);
    expect(youtubeArchive.filter((v) => !v.is_short)).toHaveLength(39);
    expect(youtubeArchive.filter((v) => v.is_short)).toHaveLength(89);

    expect(youtubeArchive.find((entry) => entry.id === "F_G7bxlDMbA")).toMatchObject({
      id: "F_G7bxlDMbA",
      title: "January 4: 2,000+ Banks Unlock a New Way to Move Money",
      published_at: "2027-01-02T15:00:00Z",
      duration_seconds: 579,
      is_short: false,
    });
    expect(
      youtubeArchive.find((entry) => entry.id === "F_G7bxlDMbA")?.description?.trim() ??
        "",
    ).toBe("");

    expect(youtubeArchive.find((entry) => entry.id === "bddvoJ-Thk8")).toMatchObject({
      id: "bddvoJ-Thk8",
      title: "The Third Privately Owned Cybercab Changes Everything",
      published_at: "2026-12-30T04:18:19Z",
      duration_seconds: 588,
      is_short: false,
    });

    expect(youtubeArchive.find((entry) => entry.id === "ABFYUYvoQWo")).toMatchObject({
      id: "ABFYUYvoQWo",
      title: "20,000 Robots a Week? Optimus Gen 3 Is Here",
      published_at: "2026-12-31T22:08:32Z",
      duration_seconds: 598,
      is_short: false,
    });
    expect(
      youtubeArchive.find((entry) => entry.id === "ABFYUYvoQWo")?.description,
    ).toContain("Tesla just dropped its Optimus Gen 3 video");

    const ep20 = youtubeArchive.find((entry) => entry.id === "qTmoYc8J_00");
    expect(ep20).toMatchObject({
      id: "qTmoYc8J_00",
      title: "Dads: Claim This Before Elon's SpaceX Shares Drop",
      published_at: "2026-12-17T15:37:00Z",
      duration_seconds: 797,
      is_short: false,
    });

    expect(youtubeArchive.find((entry) => entry.id === "-UKjPJjOPrQ")).toMatchObject({
      id: "-UKjPJjOPrQ",
      title: "The 1929 Mistake That Still Destroys Families Today",
      published_at: "2026-12-29T15:00:00Z",
      duration_seconds: 532,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "4V4CFtoBgZU")).toMatchObject({
      id: "4V4CFtoBgZU",
      title: "U.S. Strike on Cuba: The 5Ws Every Family Should Know",
      published_at: "2026-12-28T00:00:00Z",
      duration_seconds: 447,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "boU_vijyLLg")).toMatchObject({
      id: "boU_vijyLLg",
      title: "The $100,000 Silent Tax Most Dads Pay Without Knowing",
      published_at: "2026-12-26T15:00:00Z",
      duration_seconds: 561,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "e9bYNmHOjzQ")).toMatchObject({
      id: "e9bYNmHOjzQ",
      title: "Could a Cybercab Fleet Replace a Dad's Paycheck?",
      published_at: "2026-12-26T00:00:00Z",
      duration_seconds: 566,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "pV_wdU7o1FU")).toMatchObject({
      id: "pV_wdU7o1FU",
      title: "Your Kid Owns SpaceX: Raise an Owner, Not a Consumer",
      published_at: "2026-12-23T15:00:00Z",
      duration_seconds: 791,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "N0iNvHJa10U")).toMatchObject({
      id: "N0iNvHJa10U",
      title: "What Do You Really Own When You Own Tesla?",
      published_at: "2026-12-23T00:00:00Z",
      duration_seconds: 579,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "lI5PNVuKODM")).toMatchObject({
      id: "lI5PNVuKODM",
      title: "SpaceX's Ship Came Home: What Full Reuse Means for Kids",
      published_at: "2026-12-22T20:15:25Z",
      duration_seconds: 277,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "0l-u4Hmyudk")).toMatchObject({
      id: "0l-u4Hmyudk",
      title: "If SpaceX Hit 100x World GDP, What Are 2 Shares Worth?",
      published_at: "2026-12-22T14:16:11Z",
      duration_seconds: 568,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "cKBjxCr8Rgc")).toMatchObject({
      id: "cKBjxCr8Rgc",
      title: "Why SpaceX's Booster Catch Changes Your Kids' Future",
      published_at: "2026-12-22T00:24:38Z",
      duration_seconds: 289,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "dJJXRErJwEc")).toMatchObject({
      id: "dJJXRErJwEc",
      title: "Your Kid Owns SpaceX Now: What 2 Shares Could Become",
      published_at: "2026-12-21T19:46:15Z",
      duration_seconds: 483,
      is_short: false,
    });
    expect(youtubeArchive.find((entry) => entry.id === "LOO2gwvVM_E")).toMatchObject({
      id: "LOO2gwvVM_E",
      title: "SpaceX's Double Catch: The Flywheel Changing Everything",
      published_at: "2026-12-21T04:02:54Z",
      duration_seconds: 600,
      is_short: false,
    });

    expect(
      youtubeArchive
        .filter((entry) => entry.id !== "F_G7bxlDMbA")
        .every((entry) => Boolean(entry.description?.trim())),
    ).toBe(true);
    expect(youtubeArchive.some((entry) => entry.id === "7tVZNc5T0IY")).toBe(false);

    const ids = new Set(youtubeArchive.map((v) => v.id));
    for (const requiredId of [
      "F_G7bxlDMbA",
      "ABFYUYvoQWo",
      "bddvoJ-Thk8",
      "4V4CFtoBgZU",
      "-UKjPJjOPrQ",
      "boU_vijyLLg",
      "e9bYNmHOjzQ",
      "pV_wdU7o1FU",
      "N0iNvHJa10U",
      "lI5PNVuKODM",
      "0l-u4Hmyudk",
      "cKBjxCr8Rgc",
      "dJJXRErJwEc",
      "LOO2gwvVM_E",
      "qTmoYc8J_00",
      "eY425SxglvE",
      "WSZHol64AIk",
      "75C4tThfx0s",
      "rTik7d6BTuU",
      "ENQJ9AR2GAw",
      "SvZRy_vgaVQ",
    ]) {
      expect(ids.has(requiredId)).toBe(true);
    }
  });
});

describe("isShortTitle", () => {
  it("matches #short case-insensitively", () => {
    expect(isShortTitle("Quick tip #short")).toBe(true);
    expect(isShortTitle("Quick tip #Shorts")).toBe(true);
    expect(isShortTitle("Quick tip #SHORTS")).toBe(true);
    expect(isShortTitle("Full episode title")).toBe(false);
  });
});

describe("mergeYouTubeArchive", () => {
  it("dedupes by id when RSS and archive overlap, preferring RSS title/publishedAt and archive is_short", () => {
    const merged = mergeYouTubeArchive(youtubeArchive, [
      {
        id: "eY425SxglvE",
        title: "Updated Live Title #shorts",
        url: "https://www.youtube.com/watch?v=eY425SxglvE",
        publishedAt: "2026-12-16T19:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/eY425SxglvE/hqdefault.jpg",
      },
    ]);

    expect(merged).toHaveLength(youtubeArchive.length);
    const updated = merged.find((v) => v.id === "eY425SxglvE");
    expect(updated?.title).toBe("Updated Live Title #shorts");
    expect(updated?.publishedAt).toBe("2026-12-16T19:00:00Z");
    expect(updated?.isShort).toBe(false);
  });

  it("keeps every archive item when RSS returns 15 items and includes RSS-only new IDs", () => {
    const overlapping13 = youtubeArchive.slice(0, 13).map((entry) => ({
      id: entry.id,
      title: entry.title,
      url: `https://www.youtube.com/watch?v=${entry.id}`,
      publishedAt: entry.published_at,
      thumbnailUrl: `https://i.ytimg.com/vi/${entry.id}/hqdefault.jpg`,
    }));

    const rss15 = [
      {
        id: "newLongEp999",
        title: "Ep 20: Brand New Long Episode",
        url: "https://www.youtube.com/watch?v=newLongEp999",
        publishedAt: "2027-01-03T18:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/newLongEp999/hqdefault.jpg",
      },
      {
        id: "newShort999",
        title: "Brand New Short #Shorts",
        url: "https://www.youtube.com/watch?v=newShort999",
        publishedAt: "2027-01-03T17:00:00Z",
        thumbnailUrl: "https://i.ytimg.com/vi/newShort999/hqdefault.jpg",
      },
      ...overlapping13,
    ];

    const merged = mergeYouTubeArchive(youtubeArchive, rss15);
    expect(merged).toHaveLength(youtubeArchive.length + 2);

    const mergedIds = new Set(merged.map((v) => v.id));
    for (const entry of youtubeArchive) {
      expect(mergedIds.has(entry.id)).toBe(true);
    }

    const newLong = merged.find((v) => v.id === "newLongEp999");
    const newShort = merged.find((v) => v.id === "newShort999");
    expect(newLong?.isShort).toBe(false);
    expect(newShort?.isShort).toBe(true);
    expect(merged[0]?.publishedAt).toBe(
      [...merged]
        .map((video) => video.publishedAt)
        .sort((a, b) => Date.parse(b) - Date.parse(a))[0],
    );
  });
});

describe("getAllYouTubeVideos with mocked RSS fetch", () => {
  it("merges live RSS items and archive items when fetch succeeds", async () => {
    const atomXml = buildAtomFeed([
      {
        id: "rssOnly1234",
        title: "Live RSS Upload #short",
        published: "2027-01-03T12:00:00Z",
      },
      {
        id: "eY425SxglvE",
        title: "Tesla's Europe FSD Vote: Why the Stock Barely Moved",
        published: "2026-12-16T18:03:05Z",
      },
    ]);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(atomXml, { status: 200 })),
    );

    const videos = await getAllYouTubeVideos();
    expect(videos).toHaveLength(youtubeArchive.length + 1);
    expect(videos.some((video) => video.id === "rssOnly1234")).toBe(true);
    expect(videos.find((video) => video.id === "rssOnly1234")?.isShort).toBe(
      true,
    );
    expect(videos[0]?.publishedAt).toBe(
      [...videos]
        .map((video) => video.publishedAt)
        .sort((a, b) => Date.parse(b) - Date.parse(a))[0],
    );
  });

  it("returns the full archive when RSS fetch fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("Network error");
      }),
    );

    const videos = await getAllYouTubeVideos();
    expect(videos).toHaveLength(youtubeArchive.length);
    expect(videos[0]?.id).toBe("F_G7bxlDMbA");
    expect(videos[videos.length - 1]?.id).toBe("SvZRy_vgaVQ");
    expect(videos.some((video) => video.id === "7tVZNc5T0IY")).toBe(false);
    expect(videos.some((video) => video.id === "ABFYUYvoQWo")).toBe(true);
    expect(videos.some((video) => video.id === "bddvoJ-Thk8")).toBe(true);
    expect(videos.some((video) => video.id === "F_G7bxlDMbA")).toBe(true);
  });

  it("drops unavailable RSS ids from the merged catalog", async () => {
    const atomXml = buildAtomFeed([
      {
        id: "7tVZNc5T0IY",
        title: "Waiting for Mortgage Rates to Drop? Why That Can Backfire #Shorts",
        published: "2026-12-17T17:00:34Z",
      },
    ]);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(atomXml, { status: 200 })),
    );

    const videos = await getAllYouTubeVideos();
    expect(videos.some((video) => video.id === "7tVZNc5T0IY")).toBe(false);
    expect(videos).toHaveLength(youtubeArchive.length);
  });
});
