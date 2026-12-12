"use client";

import { useEffect, useRef, useState } from "react";
import { decideFormLoadAction } from "@/lib/rate-audit/gate";

const MIN_HEIGHT = 320;
const MAX_HEIGHT = 900;
const INITIAL_HEIGHT = 480;

export function RateAuditForm() {
  const [height, setHeight] = useState(INITIAL_HEIGHT);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const hasLoadedRef = useRef(false);
  const pendingRef = useRef(false);
  const navigatingRef = useRef(false);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      if (typeof event.data !== "object" || event.data === null) return;

      const data = event.data as { type?: unknown; height?: unknown };

      if (data.type === "ledger-rate-audit-form-pending") {
        pendingRef.current = true;
        return;
      }

      if (
        data.type === "ledger-rate-audit-form-height" &&
        typeof data.height === "number" &&
        Number.isFinite(data.height)
      ) {
        const clamped = Math.min(
          MAX_HEIGHT,
          Math.max(MIN_HEIGHT, Math.round(data.height))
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

    const action = decideFormLoadAction({
      hasLoadedBefore,
      iframe: iframeRef.current,
      alreadyHandled: navigatingRef.current,
      pendingSubmit: pendingRef.current,
    });

    if (action !== "redirect") {
      return;
    }

    navigatingRef.current = true;
    window.location.assign("/rate-audit/thank-you");
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-[#1c1c1c]">
      <iframe
        ref={iframeRef}
        src="/kajabi/rate-audit-form.html"
        title="Sign up for the free audit"
        loading="lazy"
        height={height}
        onLoad={handleLoad}
        className="block w-full border-0"
      />
    </div>
  );
}
