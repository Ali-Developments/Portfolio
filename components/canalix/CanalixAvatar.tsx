"use client";

import type { CanalixExpression } from "@/config/canalix";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface CanalixAvatarProps {
  expression?: CanalixExpression;
  size?: 22 | 26 | 32 | 40;
  className?: string;
}

/**
 * Compact animated emoji/avatar variant of Canalix designed for chat messages,
 * loading indicators, navigation, error banners, and unobtrusive companions.
 * Preserves Canalix's pearl-capsule + obsidian visor + orbital halo silhouette.
 */
export function CanalixAvatar({
  expression = "idle",
  size = 26,
  className = "",
}: CanalixAvatarProps) {
  const { motionReduced } = useMotionPreference();

  const isSmile =
    expression === "welcome" ||
    expression === "happy" ||
    expression === "success";
  const isSleep = expression === "offline";
  const isError = expression === "error";
  const isThinking =
    expression === "thinking" ||
    expression === "searching" ||
    expression === "working";

  return (
    <span
      className={`canalix-avatar ${className}`.trim()}
      data-expression={expression}
      data-paused={motionReduced ? "true" : "false"}
      aria-hidden="true"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle orbital ring */}
        <ellipse
          cx="18"
          cy="19"
          rx="15.5"
          ry="5.5"
          transform="rotate(-18 18 19)"
          stroke={isError ? "#E292A8" : "#A89BE8"}
          strokeOpacity={isSleep ? "0.28" : "0.62"}
          strokeWidth="1.1"
          className={isThinking ? "canalix-avatar-ring-spin" : undefined}
        />

        {/* Crown diamond */}
        <polygon
          points="18,4.2 19.8,6.6 18,9 16.2,6.6"
          fill={isSleep ? "#8B84A6" : "#DFD9FF"}
        />

        {/* Pearl-lavender capsule silhouette */}
        <rect
          x="7.5"
          y="9.5"
          width="21"
          height="18"
          rx="8.5"
          fill={isSleep ? "#B8B2CC" : "#EAE6FA"}
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="0.7"
        />

        {/* Dark digital visor */}
        <rect x="10.2" y="13.2" width="15.6" height="10.2" rx="4.8" fill="#0B0A14" />

        {/* Expressive eyes scaled for crisp 22-40px legibility */}
        {isSmile ? (
          <>
            <path
              d="M 12.6 18.8 Q 14.5 16.2 16.4 18.8"
              stroke="#F4F2FF"
              strokeWidth="1.65"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 19.6 18.8 Q 21.5 16.2 23.4 18.8"
              stroke="#F4F2FF"
              strokeWidth="1.65"
              strokeLinecap="round"
              fill="none"
            />
          </>
        ) : isSleep ? (
          <>
            <path
              d="M 12.8 18.2 Q 14.5 20.1 16.2 18.2"
              stroke="#9693A5"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 19.8 18.2 Q 21.5 20.1 23.2 18.2"
              stroke="#9693A5"
              strokeWidth="1.4"
              strokeLinecap="round"
              fill="none"
            />
          </>
        ) : isError ? (
          <>
            <circle cx="14.5" cy="18.4" r="1.45" fill="#F2C6D4" />
            <circle cx="21.5" cy="18.4" r="1.45" fill="#F2C6D4" />
          </>
        ) : (
          <g className="canalix-avatar-eyes">
            <ellipse
              cx="14.5"
              cy="18.3"
              rx="1.5"
              ry={isThinking ? "1.1" : "2.1"}
              fill="#F4F2FF"
            />
            <ellipse
              cx="21.5"
              cy="18.3"
              rx="1.5"
              ry={isThinking ? "1.1" : "2.1"}
              fill="#F4F2FF"
            />
          </g>
        )}

        {expression === "protected" && (
          <circle
            cx="18"
            cy="18.5"
            r="14.5"
            stroke="#A89BE8"
            strokeOpacity="0.48"
            strokeDasharray="3 2.5"
            strokeWidth="1"
          />
        )}

        {expression === "curious" && (
          <text
            x="28.5"
            y="10.5"
            fill="#C9C0F5"
            fontFamily="var(--font-mono)"
            fontSize="8.5"
            fontWeight="600"
          >
            ?
          </text>
        )}

        {expression === "success" && (
          <path
            d="M 30 4.5 L 31 7 L 33.5 8 L 31 9 L 30 11.5 L 29 9 L 26.5 8 L 29 7 Z"
            fill="#DFD9FF"
          />
        )}
      </svg>
    </span>
  );
}
