import Image from "next/image";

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
  return (
    <span
      className={`cf-car-photo-wrap cf-car-stack ${doorsOpen ? "is-doors-open" : ""}`.trim()}
      aria-hidden={hero ? undefined : true}
    >
      <Image
        src={CLOSED_SRC}
        alt={hero ? "Champagne-gold Tesla Cybercab with butterfly doors closed" : ""}
        width={PHOTO_WIDTH}
        height={PHOTO_HEIGHT}
        sizes={sizes}
        loading={lazy ? "lazy" : "eager"}
        className="cf-car-photo"
      />
      <Image
        src={OPEN_SRC}
        alt=""
        width={PHOTO_WIDTH}
        height={PHOTO_HEIGHT}
        sizes={sizes}
        loading={lazy ? "lazy" : "eager"}
        className="cf-car-photo cf-car-photo-open"
        aria-hidden="true"
      />
    </span>
  );
}
