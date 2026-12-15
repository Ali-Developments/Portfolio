"use client";

interface AskAliCoreEmblemProps {
  state?: "idle" | "thinking" | "error";
  size?: "hero" | "inline";
}

export function AskAliCoreEmblem({
  state = "idle",
  size = "hero",
}: AskAliCoreEmblemProps) {
  const dim = size === "hero" ? 72 : 24;

  return (
    <span
      className={`ask-core-emblem ask-core-emblem--${size}`}
      data-state={state}
      aria-hidden="true"
    >
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`askCoreGlow-${size}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#91B6E8" stopOpacity="0.34" />
            <stop offset="60%" stopColor="#526887" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#10141E" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle
          cx="40"
          cy="40"
          r="34"
          fill={`url(#askCoreGlow-${size})`}
          className="ask-core-halo"
        />

        <g className="ask-core-ring ask-core-ring-1">
          <ellipse
            cx="40"
            cy="40"
            rx="30"
            ry="13"
            transform="rotate(-24 40 40)"
            stroke="#91B6E8"
            strokeOpacity="0.62"
            strokeWidth="1.05"
          />
        </g>

        <g className="ask-core-ring ask-core-ring-2">
          <ellipse
            cx="40"
            cy="40"
            rx="27"
            ry="11"
            transform="rotate(34 40 40)"
            stroke="#7592B8"
            strokeOpacity="0.46"
            strokeWidth="0.95"
          />
        </g>

        <g className="ask-core-ring ask-core-ring-3">
          <ellipse
            cx="40"
            cy="40"
            rx="21"
            ry="9.5"
            transform="rotate(86 40 40)"
            stroke="#526887"
            strokeOpacity="0.48"
            strokeWidth="0.9"
          />
        </g>

        <polygon
          points="40,32.5 46,40 40,47.5 34,40"
          fill="#F0F3F8"
          fillOpacity="0.92"
          stroke="#91B6E8"
          strokeWidth="0.8"
          className="ask-core-seed"
        />
      </svg>
    </span>
  );
}
