import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./motion.css";
import "./print.css";

export const viewport: Viewport = {
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
  themeColor: "#1c1c1c",
};

export const metadata: Metadata = {
  title: "The Bank of Dad Rate & Bill Check",
  description:
    "Find your top 3 household money leaks in 3 minutes—no statements required.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RateAuditAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="rate-audit-app-shell min-h-screen bg-[#1c1c1c] text-[#f5f5f5] antialiased selection:bg-[#c8a656] selection:text-[#1c1c1c]">
      {children}
    </div>
  );
}
