import Link from "next/link";

export type SocialPlatform =
  | "linkedin"
  | "facebook"
  | "instagram"
  | "github"
  | "email"
  | "mostaql"
  | "portfolio"
  | "location";

interface SocialIconLinkProps {
  platform: SocialPlatform;
  href?: string;
  label: string;
  tooltip?: string;
  size?: "sm" | "md";
  variant?: "icon" | "compact";
  className?: string;
}

function renderPlatformSvg(platform: SocialPlatform) {
  switch (platform) {
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="currentColor"
            d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z"
          />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="currentColor"
            d="M12 2.04c-5.5 0-10 4.49-10 10.02 0 5 3.66 9.15 8.44 9.9v-7H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.23.19 2.23.19v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33v7a10 10 0 0 0 8.44-9.9c0-5.53-4.5-10.02-10-10.02Z"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="currentColor"
            d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z"
          />
        </svg>
      );
    case "github":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="currentColor"
            d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z"
          />
        </svg>
      );
    case "email":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm0 2 8 5 8-5"
          />
        </svg>
      );
    case "mostaql":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-12 0h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm0 5h16"
          />
        </svg>
      );
    case "portfolio":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="4.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(-24 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="4.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(24 12 12)"
          />
        </svg>
      );
    case "location":
      return (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="social-icon-svg">
          <path
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 21s-6-5.3-6-10.5a6 6 0 1 1 12 0C18 15.7 12 21 12 21Zm0-8.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"
          />
        </svg>
      );
  }
}

export function PlatformIcon({
  platform,
  className = "",
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center justify-center ${className}`.trim()}>
      {renderPlatformSvg(platform)}
    </span>
  );
}

export function SocialIconLink({
  platform,
  href,
  label,
  tooltip,
  size = "md",
  variant = "icon",
  className = "",
}: SocialIconLinkProps) {
  const tip = tooltip ?? label;
  const classes = `social-icon-link social-icon-${platform} social-icon-${size} social-icon-variant-${variant} ${className}`.trim();

  const inner = (
    <>
      {renderPlatformSvg(platform)}
      {variant === "compact" && <span className="social-icon-text">{label}</span>}
    </>
  );

  if (!href) {
    return (
      <span className={classes} title={tip} aria-label={label}>
        {inner}
      </span>
    );
  }

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={classes} title={tip} aria-label={label}>
        {inner}
      </Link>
    );
  }

  const isMailto = href.startsWith("mailto:");
  return (
    <a
      href={href}
      className={classes}
      title={tip}
      aria-label={label}
      target={isMailto ? undefined : "_blank"}
      rel={isMailto ? undefined : "noopener noreferrer"}
    >
      {inner}
    </a>
  );
}

