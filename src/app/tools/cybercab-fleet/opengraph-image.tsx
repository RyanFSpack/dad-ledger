import { ImageResponse } from "next/og";
import { FLEET_H1, FLEET_META_DESCRIPTION } from "@/data/cybercab-fleet";

export const alt = "Cybercab Fleet Calculator from The Dad Ledger";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function CybercabFleetOpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0B132B",
          color: "#FAF8F5",
          padding: "72px",
        }}
      >
        <div
          style={{
            display: "flex",
            color: "#D4AF37",
            fontSize: 22,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            fontWeight: 700,
          }}
        >
          Cybercab Fleet Calculator
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 64, lineHeight: 1.05 }}>
            {FLEET_H1}
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 24,
              fontSize: 28,
              color: "#E2E8F0",
              maxWidth: 980,
            }}
          >
            {FLEET_META_DESCRIPTION}
          </div>
        </div>
        <div style={{ display: "flex", color: "#D4AF37", fontSize: 24 }}>
          dadledger.com/tools/cybercab-fleet
        </div>
      </div>
    ),
    size,
  );
}
