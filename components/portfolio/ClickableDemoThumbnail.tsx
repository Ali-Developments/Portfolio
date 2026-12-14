"use client";

import { useRef, useState } from "react";
import { VideoDemoModal } from "./VideoDemoModal";
import Image from "next/image";

interface ClickableDemoThumbnailProps {
  projectName: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  videoSrc: string;
  priority?: boolean;
}

export function ClickableDemoThumbnail({
  projectName,
  thumbnailSrc,
  thumbnailAlt,
  videoSrc,
  priority = false,
}: ClickableDemoThumbnailProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className="demo-media-link"
        aria-haspopup="dialog"
        aria-label={`Play ${projectName} demo video`}
        onClick={() => setOpen(true)}
      >
        <Image
          src={thumbnailSrc}
          alt={thumbnailAlt}
          fill
          priority={priority}
          sizes="(max-width: 900px) 92vw, 960px"
          className="demo-media-img"
        />
        <span className="demo-media-vignette" aria-hidden="true" />
        <span className="demo-play-control" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.64-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
          </svg>
        </span>
      </button>
      {open && (
        <VideoDemoModal
          projectName={projectName}
          videoSrc={videoSrc}
          posterSrc={thumbnailSrc}
          trigger={trigger}
          onClose={() => {
            setOpen(false);
          }}
        />
      )}
    </>
  );
}
