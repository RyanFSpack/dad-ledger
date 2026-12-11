import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const shareImageSize = { width: 1200, height: 630 };
export const shareImageContentType = "image/png";
export const shareImageAlt = `${site.name}. ${site.tagline}`;

export function ShareImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f7f8f6",
          color: "#14211c",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 22,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#0c5c45",
            fontWeight: 700,
          }}
        >
          {site.motto}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 84,
              lineHeight: 1,
              fontWeight: 700,
            }}
          >
            {site.name}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 36,
              lineHeight: 1.3,
            }}
          >
            {site.tagline}
          </div>
        </div>
      </div>
    ),
    { ...shareImageSize },
  );
}
