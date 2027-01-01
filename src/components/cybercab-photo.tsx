"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const CLOSED_SRC = "/tools/cybercab-fleet/cybercab-closed.webp";
const OPEN_SRC = "/tools/cybercab-fleet/cybercab-open.webp";
const PHOTO_WIDTH = 1280;
const PHOTO_HEIGHT = 720;

type CybercabPhotoProps = {
  doorsOpen?: boolean;
  hero?: boolean;
  lazy?: boolean;
  sizes: string;
};

export function CybercabPhoto({
  doorsOpen = false,
  hero = false,
  lazy = false,
  sizes,
}: CybercabPhotoProps) {
  const [openReady, setOpenReady] = useState(false);
  const openMounted = doorsOpen || openReady;

  useEffect(() => {
    if (openMounted) {
      return;
    }
    let idleId: number | undefined;
    let timeoutId: number | undefined;
    const mountOpen = () => setOpenReady(true);
    const scheduleIdle = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(mountOpen);
      } else {
        timeoutId = window.setTimeout(mountOpen, 1);
      }
    };
    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle);
    }
    return () => {
      window.removeEventListener("load", scheduleIdle);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        window.clearTimeout(timeoutId);
      }
    };
  }, [openMounted]);

  return (
    <span
      className={`cf-car-photo-wrap cf-car-stack ${doorsOpen ? "is-doors-open" : ""}`.trim()}
      aria-hidden={hero ? undefined : true}
      onPointerEnter={() => setOpenReady(true)}
      onFocusCapture={() => setOpenReady(true)}
    >
      <Image
        src={CLOSED_SRC}
        alt={hero ? "Champagne-gold Tesla Cybercab with butterfly doors closed" : ""}
        width={PHOTO_WIDTH}
        height={PHOTO_HEIGHT}
        sizes={sizes}
        preload={hero}
        fetchPriority={hero ? "high" : undefined}
        loading={hero ? undefined : lazy ? "lazy" : "eager"}
        className="cf-car-photo"
      />
      {openMounted ? (
        <Image
          src={OPEN_SRC}
          alt=""
          width={PHOTO_WIDTH}
          height={PHOTO_HEIGHT}
          sizes={sizes}
          loading="lazy"
          className="cf-car-photo cf-car-photo-open"
          aria-hidden="true"
        />
      ) : null}
    </span>
  );
}
