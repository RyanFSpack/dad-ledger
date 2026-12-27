import type { ReactNode } from "react";
import { Fraunces, Inter } from "next/font/google";
import "./compounding-clock.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export default function CompoundingClockLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`${fraunces.variable} ${inter.variable}`}>{children}</div>
  );
}
