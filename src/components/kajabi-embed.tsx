"use client";

import { useRef } from "react";

function embedDocument(src: string): string {
  const safeSrc = src.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="margin:0"><script src="${safeSrc}"></script></body></html>`;
}

export function KajabiEmbed({ src }: { src: string }) {
  const frame = useRef<HTMLIFrameElement>(null);

  return (
    <iframe
      ref={frame}
      title="Email"
      srcDoc={embedDocument(src)}
      onLoad={() => {
        const node = frame.current;
        const height = node?.contentDocument?.body?.scrollHeight;
        if (node && height) {
          node.style.height = `${Math.max(height, 280)}px`;
        }
      }}
      style={{ width: "100%", border: 0, minHeight: 280 }}
    />
  );
}
