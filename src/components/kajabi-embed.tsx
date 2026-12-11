"use client";

import { useEffect, useRef } from "react";

export function KajabiEmbed({ src }: { src: string }) {
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = slot.current;
    if (!node) {
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    node.appendChild(script);

    return () => {
      script.remove();
    };
  }, [src]);

  return <div ref={slot} />;
}
