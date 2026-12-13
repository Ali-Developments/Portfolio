import Image from "next/image";

interface ClickableDemoThumbnailProps {
  projectName: string;
  demoVideoUrl: string;
  thumbnailSrc: string;
  thumbnailAlt: string;
  durationNote?: string;
  priority?: boolean;
}

export function ClickableDemoThumbnail({
  projectName,
  demoVideoUrl,
  thumbnailSrc,
  thumbnailAlt,
  durationNote,
  priority = false,
}: ClickableDemoThumbnailProps) {
  return (
    <a
      href={demoVideoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="demo-media-link"
      aria-label={`Watch ${projectName} official demo video (opens Google Drive in a new tab)`}
    >
      <Image
        src={thumbnailSrc}
        alt={thumbnailAlt}
        fill
        priority={priority}
        sizes="(max-width: 900px) 94vw, 54vw"
        className="demo-media-img"
      />
      <span className="demo-media-scrim" aria-hidden="true" />

      <span className="demo-play-center" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.64-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
        </svg>
      </span>

      <span className="demo-media-footer">
        <span className="demo-watch-badge">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
          <span>Watch Demo</span>
        </span>
        {durationNote && (
          <span className="demo-duration-note">{durationNote}</span>
        )}
      </span>
    </a>
  );
}
