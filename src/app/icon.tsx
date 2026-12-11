import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0c5c45",
          color: "#f7f8f6",
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "-0.04em",
        }}
      >
        DL
      </div>
    ),
    { ...size },
  );
}
