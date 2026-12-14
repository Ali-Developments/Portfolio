import Image from "next/image";

interface ClickableDemoThumbnailProps {
  projectName: string;
  demoVideoUrl: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  priority?: boolean;
}

export function ClickableDemoThumbnail({
  projectName,
  demoVideoUrl,
  thumbnailSrc,
  thumbnailAlt,
  priority = false,
}: ClickableDemoThumbnailProps) {
  return (
    <a
      href={demoVideoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="demo-media-link"
      aria-label={`Watch ${projectName} demo video (opens in a new tab)`}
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
    </a>
  );
}
