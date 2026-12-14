"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { CanalixExpression } from "@/config/canalix";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface CanalixCharacterProps {
  expression?: CanalixExpression;
  size?: number;
  trackPointer?: boolean;
  showRings?: boolean;
  className?: string;
  decorative?: boolean;
}

function renderEyes(expression: CanalixExpression) {
  switch (expression) {
    case "welcome":
    case "happy":
    case "success":
      return (
        <g className="canalix-eyes canalix-eyes--smile">
          <path
            d="M 46 61.5 Q 52 54.5 58 61.5"
            stroke="#F4F2FF"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 70 61.5 Q 76 54.5 82 61.5"
            stroke="#F4F2FF"
            strokeWidth="3.4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case "listening":
      return (
        <g className="canalix-eyes canalix-eyes--listening">
          <ellipse cx="52" cy="59.5" rx="4.6" ry="6.2" fill="#F4F2FF" />
          <ellipse cx="76" cy="59.5" rx="4.6" ry="6.2" fill="#F4F2FF" />
          <circle cx="53.4" cy="57.4" r="1.35" fill="#A89BE8" />
          <circle cx="77.4" cy="57.4" r="1.35" fill="#A89BE8" />
        </g>
      );

    case "curious":
      return (
        <g className="canalix-eyes canalix-eyes--curious">
          <ellipse cx="52" cy="60.5" rx="3.9" ry="5.5" fill="#F4F2FF" />
          <ellipse cx="76" cy="58.5" rx="4.5" ry="6.2" fill="#F4F2FF" />
        </g>
      );

    case "thinking":
      return (
        <g className="canalix-eyes canalix-eyes--thinking">
          <rect x="47.5" y="57.5" width="9" height="4.2" rx="2.1" fill="#E4DEFF" />
          <rect x="71.5" y="57.5" width="9" height="4.2" rx="2.1" fill="#E4DEFF" />
        </g>
      );

    case "searching":
      return (
        <g className="canalix-eyes canalix-eyes--searching">
          <circle cx="52" cy="59.5" r="4.2" fill="#F4F2FF" />
          <circle cx="76" cy="59.5" r="4.2" fill="#F4F2FF" />
          <line
            x1="57.5"
            y1="59.5"
            x2="70.5"
            y2="59.5"
            stroke="#A89BE8"
            strokeWidth="1.2"
            strokeDasharray="2 2"
          />
        </g>
      );

    case "working":
      return (
        <g className="canalix-eyes canalix-eyes--working">
          <rect x="47" y="56.5" width="9.5" height="5.4" rx="2.7" fill="#F4F2FF" />
          <rect x="71.5" y="56.5" width="9.5" height="5.4" rx="2.7" fill="#F4F2FF" />
          <rect x="52" y="67.5" width="24" height="1.8" rx="0.9" fill="#A89BE8" opacity="0.72" />
        </g>
      );

    case "responding":
      return (
        <g className="canalix-eyes canalix-eyes--responding">
          <ellipse cx="52" cy="59" rx="4.2" ry="5.3" fill="#F4F2FF" />
          <ellipse cx="76" cy="59" rx="4.2" ry="5.3" fill="#F4F2FF" />
          <path
            d="M 58 67.5 Q 64 71 70 67.5"
            stroke="#C7BEF6"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
            className="canalix-voice-arc"
          />
        </g>
      );

    case "protected":
      return (
        <g className="canalix-eyes canalix-eyes--protected">
          <rect x="47.5" y="57" width="9.2" height="5.2" rx="2.6" fill="#E8E4FA" />
          <rect x="71.3" y="57" width="9.2" height="5.2" rx="2.6" fill="#E8E4FA" />
        </g>
      );

    case "error":
      return (
        <g className="canalix-eyes canalix-eyes--error">
          <path
            d="M 47.5 56.5 L 56.5 60.5"
            stroke="#F2C6D4"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M 80.5 56.5 L 71.5 60.5"
            stroke="#F2C6D4"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="52" cy="63" r="2.6" fill="#F2C6D4" />
          <circle cx="76" cy="63" r="2.6" fill="#F2C6D4" />
        </g>
      );

    case "offline":
      return (
        <g className="canalix-eyes canalix-eyes--offline">
          <path
            d="M 46.5 60 Q 52 64.5 57.5 60"
            stroke="#9693A5"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 70.5 60 Q 76 64.5 81.5 60"
            stroke="#9693A5"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case "idle":
    default:
      return (
        <g className="canalix-eyes canalix-eyes--idle">
          <ellipse cx="52" cy="59.5" rx="4.1" ry="5.6" fill="#F4F2FF" />
          <ellipse cx="76" cy="59.5" rx="4.1" ry="5.6" fill="#F4F2FF" />
        </g>
      );
  }
}

export function CanalixCharacter({
  expression = "idle",
  size = 136,
  trackPointer = false,
  showRings = true,
  className = "",
  decorative = true,
}: CanalixCharacterProps) {
  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const { motionReduced } = useMotionPreference();
  const [offscreen, setOffscreen] = useState(false);
  const [gaze, setGaze] = useState({ x: 0, y: 0 });

  // Pause CSS animations cleanly whenever character is scrolled offscreen
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setOffscreen(!entry.isIntersecting);
        }
      },
      { threshold: 0.02 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Subtle cursor-proximity eye/head gaze when enabled and visible
  useEffect(() => {
    if (!trackPointer || motionReduced || offscreen) {
      setGaze({ x: 0, y: 0 });
      return;
    }

    let frameId = 0;
    const onMove = (event: PointerEvent) => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = 0;
        const el = rootRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = Math.max(-1, Math.min(1, (event.clientX - cx) / 320));
        const dy = Math.max(-1, Math.min(1, (event.clientY - cy) / 320));
        setGaze({ x: dx * 3.2, y: dy * 2.2 });
      });
    };

    const onLeave = () => setGaze({ x: 0, y: 0 });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [trackPointer, motionReduced, offscreen]);

  const paused = motionReduced || offscreen;

  return (
    <span
      ref={rootRef}
      className={`canalix-char ${className}`.trim()}
      data-expression={expression}
      data-paused={paused ? "true" : "false"}
      aria-hidden={decorative ? "true" : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : `Canalix AI companion (${expression})`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 128 128"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id={`cxAura-${uid}`} cx="50%" cy="48%" r="50%">
            <stop
              offset="0%"
              stopColor={expression === "error" ? "#E292A8" : "#A89BE8"}
              stopOpacity={expression === "offline" ? "0.1" : "0.28"}
            />
            <stop offset="65%" stopColor="#665B9B" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#08080C" stopOpacity="0" />
          </radialGradient>

          {/* Original Concept A: Sculpted Pearl-Lavender Capsule Shell */}
          <radialGradient id={`cxShell-${uid}`} cx="38%" cy="28%" r="68%">
            <stop offset="0%" stopColor="#FAF9FF" />
            <stop offset="46%" stopColor="#DFDAFA" />
            <stop offset="82%" stopColor="#AEA3E0" />
            <stop offset="100%" stopColor="#776BA8" />
          </radialGradient>

          <linearGradient id={`cxVisor-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#131122" />
            <stop offset="100%" stopColor="#090810" />
          </linearGradient>
        </defs>

        {/* Ambient lavender floor & halo */}
        <circle cx="64" cy="64" r="56" fill={`url(#cxAura-${uid})`} />
        <ellipse
          cx="64"
          cy="112"
          rx="22"
          ry="4.2"
          fill="#A89BE8"
          opacity={expression === "offline" ? "0.1" : "0.22"}
          className="canalix-shadow"
        />

        {/* Back orbital ring behind body */}
        {showRings && (
          <g className="canalix-orbit-back">
            <ellipse
              cx="64"
              cy="66"
              rx="52"
              ry="17"
              transform="rotate(-19 64 66)"
              stroke="#A89BE8"
              strokeOpacity={expression === "offline" ? "0.22" : "0.46"}
              strokeWidth="1.25"
            />
            <ellipse
              cx="64"
              cy="66"
              rx="46"
              ry="14.5"
              transform="rotate(24 64 66)"
              stroke="#665B9B"
              strokeOpacity={expression === "offline" ? "0.18" : "0.4"}
              strokeWidth="1.05"
            />
          </g>
        )}

        {/* Main floating sculpted capsule body */}
        <g className="canalix-body-float">
          {/* Crown orbital diamond antenna */}
          <polygon
            points="64,19 67.5,24.5 64,29.5 60.5,24.5"
            fill={expression === "offline" ? "#776E99" : "#D9D2FA"}
            className="canalix-crown"
          />

          {/* Sculpted pearl-lavender geometric capsule (smooth rounded astrolabe pod) */}
          <rect
            x="30"
            y="34"
            width="68"
            height="58"
            rx="28"
            fill={`url(#cxShell-${uid})`}
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="1"
          />

          {/* Subtle top specular crescent for 3D sculptural depth */}
          <path
            d="M 44 41 Q 64 35 84 41"
            stroke="rgba(255, 255, 255, 0.58)"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Recessed dark obsidian digital visor */}
          <rect
            x="38.5"
            y="45.5"
            width="51"
            height="32"
            rx="15"
            fill={`url(#cxVisor-${uid})`}
            stroke="rgba(168, 155, 232, 0.42)"
            strokeWidth="1.15"
          />

          {/* Subtle visor reflection line */}
          <path
            d="M 48 49.5 Q 64 47.2 80 49.5"
            stroke="rgba(240, 239, 245, 0.14)"
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Expressive illuminated eyes (with optional pointer gaze offset) */}
          <g
            style={
              gaze.x !== 0 || gaze.y !== 0
                ? {
                    transform: `translate(${gaze.x.toFixed(1)}px, ${gaze.y.toFixed(1)}px)`,
                  }
                : undefined
            }
          >
            {renderEyes(expression)}
          </g>
        </g>

        {/* Front orbital satellite pulse */}
        {showRings && (
          <g className="canalix-orbit-front">
            <circle
              cx="111"
              cy="54"
              r="3"
              fill="#F0EFF5"
              stroke="#A89BE8"
              strokeWidth="1.2"
              opacity={expression === "offline" ? "0.3" : "0.92"}
            />
          </g>
        )}

        {/* Expression-specific controlled micro-elements */}
        {expression === "curious" && (
          <text
            x="101"
            y="34"
            fill="#C9C0F5"
            fontFamily="var(--font-mono)"
            fontSize="16"
            fontWeight="600"
            className="canalix-glyph-float"
          >
            ?
          </text>
        )}

        {expression === "offline" && (
          <g className="canalix-sleep-z" fill="#9693A5" fontFamily="var(--font-mono)">
            <text x="95" y="34" fontSize="11">
              z
            </text>
            <text x="103" y="25" fontSize="13.5" opacity="0.72">
              z
            </text>
          </g>
        )}

        {expression === "success" && (
          <g className="canalix-sparkles" fill="#DFD9FF">
            <path d="M 103 24 L 105 29 L 110 31 L 105 33 L 103 38 L 101 33 L 96 31 L 101 29 Z" />
            <path
              d="M 24 31 L 25.3 34.2 L 28.5 35.5 L 25.3 36.8 L 24 40 L 22.7 36.8 L 19.5 35.5 L 22.7 34.2 Z"
              opacity="0.78"
            />
          </g>
        )}

        {expression === "happy" && (
          <g
            className="canalix-happy-ticks"
            stroke="#C8BFF5"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <line x1="21" y1="42" x2="15" y2="38" />
            <line x1="20" y1="52" x2="13" y2="52" />
            <line x1="107" y1="42" x2="113" y2="38" />
            <line x1="108" y1="52" x2="115" y2="52" />
          </g>
        )}

        {expression === "searching" && (
          <g className="canalix-search-nodes">
            <line
              x1="21"
              y1="38"
              x2="42"
              y2="46"
              stroke="#A89BE8"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <line
              x1="107"
              y1="38"
              x2="86"
              y2="46"
              stroke="#A89BE8"
              strokeOpacity="0.45"
              strokeWidth="1"
            />
            <circle cx="21" cy="38" r="3" fill="#DFD9FF" />
            <circle cx="107" cy="38" r="3" fill="#DFD9FF" />
            <circle cx="104" cy="86" r="2.4" fill="#A89BE8" />
          </g>
        )}

        {expression === "working" && (
          <g className="canalix-work-bars">
            <rect x="44" y="96" width="12" height="2.4" rx="1.2" fill="#A89BE8" opacity="0.82" />
            <rect x="60" y="96" width="24" height="2.4" rx="1.2" fill="#DFD9FF" opacity="0.72" />
            <rect x="50" y="101.5" width="28" height="2" rx="1" fill="#665B9B" opacity="0.75" />
          </g>
        )}

        {expression === "protected" && (
          <g className="canalix-shield">
            <path
              d="M 64 14 L 106 32 L 106 72 C 106 94 87 109 64 115 C 41 109 22 94 22 72 L 22 32 Z"
              fill="rgba(168, 155, 232, 0.06)"
              stroke="#A89BE8"
              strokeOpacity="0.58"
              strokeWidth="1.35"
            />
          </g>
        )}
      </svg>
    </span>
  );
}
