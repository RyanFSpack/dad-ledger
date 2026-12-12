"use client";

import { useEffect, useRef, useState } from "react";
import {
  decideGateLoadAction,
  GATE_IFRAME_SRC,
  parseGateFormMessage,
} from "@/lib/rate-audit/gate";

const MIN_HEIGHT = 320;
const MAX_HEIGHT = 900;
const INITIAL_HEIGHT = 480;

interface RateAuditEmailGateProps {
  onUnlock: () => void;
  reducedMotion: boolean;
}

export function RateAuditEmailGate({
  onUnlock,
  reducedMotion,
}: RateAuditEmailGateProps) {
  const [height, setHeight] = useState(INITIAL_HEIGHT);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const hasLoadedRef = useRef(false);
  const pendingRef = useRef(false);
  const unlockedRef = useRef(false);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      const parsed = parseGateFormMessage({
        origin: event.origin,
        expectedOrigin: window.location.origin,
        source: event.source,
        expectedSource: iframeRef.current?.contentWindow,
        data: event.data,
      });

      if (!parsed) {
        return;
      }

      if (parsed.kind === "pending") {
        pendingRef.current = true;
        return;
      }

      if (parsed.kind === "height") {
        const clamped = Math.min(
          MAX_HEIGHT,
          Math.max(MIN_HEIGHT, Math.round(parsed.height))
        );
        setHeight(clamped);
      }
    }

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  function handleLoad() {
    const hasLoadedBefore = hasLoadedRef.current;
    hasLoadedRef.current = true;

    const action = decideGateLoadAction({
      hasLoadedBefore,
      iframe: iframeRef.current,
      alreadyHandled: unlockedRef.current,
      pendingSubmit: pendingRef.current,
    });

    if (action !== "unlock") {
      return;
    }

    unlockedRef.current = true;
    onUnlock();
  }

  return (
    <section
      aria-labelledby="rate-audit-gate-heading"
      className={`rate-audit-email-gate rounded-xl border border-[#333333] bg-[#262626] p-6 print:hidden ${
        reducedMotion ? "" : "step-enter"
      }`}
    >
      <h1
        id="rate-audit-gate-heading"
        className="font-serif text-2xl font-bold text-[#f5f5f5] sm:text-3xl"
      >
        Your Money Leak report is ready
      </h1>
      <p className="mt-2 text-base leading-relaxed text-[#d4d4d4]">
        Enter your name and email to see your results and printable plan.
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-[#333333] bg-[#1c1c1c]">
        <iframe
          ref={iframeRef}
          src={GATE_IFRAME_SRC}
          title="Unlock your Money Leak report"
          height={height}
          onLoad={handleLoad}
          className="block w-full border-0"
        />
      </div>
    </section>
  );
}
