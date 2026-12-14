"use client";

import { useEffect, useRef, useState } from "react";
import type { LivingEnvironmentVariant } from "@/config/canalix";
import { useMotionPreference } from "@/hooks/useMotionPreference";

interface DynamicPageEnvironmentProps {
  variant: LivingEnvironmentVariant;
}

/**
 * Page-specific ambient motion environments communicating each destination's
 * domain visually without cluttering editorial typography or opening extra
 * WebGL contexts. Automatically pauses under reduced motion or offscreen.
 */
export function DynamicPageEnvironment({
  variant,
}: DynamicPageEnvironmentProps) {
  const { motionReduced } = useMotionPreference();
  const ref = useRef<HTMLDivElement | null>(null);
  const [offscreen, setOffscreen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setOffscreen(!entries[0].isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (variant === "none") return null;

  const paused = motionReduced || offscreen;

  return (
    <div
      ref={ref}
      className={`living-env living-env--${variant}`}
      data-paused={paused ? "true" : "false"}
      aria-hidden="true"
    >
      {variant === "devsim" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Collaborative 4-agent mesh: Client, PM, Senior, QA */}
          <path
            d="M 790 120 Q 940 90 1070 165"
            stroke="#A89BE8"
            strokeOpacity="0.24"
            strokeWidth="1"
            className="env-signal-path"
          />
          <path
            d="M 1070 165 Q 1095 280 980 355"
            stroke="#A89BE8"
            strokeOpacity="0.22"
            strokeWidth="1"
            className="env-signal-path env-signal-path--delay1"
          />
          <path
            d="M 980 355 Q 845 365 760 265"
            stroke="#8F82D6"
            strokeOpacity="0.22"
            strokeWidth="1"
            className="env-signal-path env-signal-path--delay2"
          />
          <path
            d="M 760 265 Q 750 185 790 120"
            stroke="#665B9B"
            strokeOpacity="0.24"
            strokeWidth="1"
            className="env-signal-path env-signal-path--delay3"
          />
          <path
            d="M 790 120 L 980 355 M 1070 165 L 760 265"
            stroke="#665B9B"
            strokeOpacity="0.13"
            strokeDasharray="4 6"
            strokeWidth="0.9"
          />

          {[
            { x: 790, y: 120, label: "Client", cls: "env-float-a" },
            { x: 1070, y: 165, label: "PM", cls: "env-float-b" },
            { x: 980, y: 355, label: "Senior", cls: "env-float-c" },
            { x: 760, y: 265, label: "QA", cls: "env-float-d" },
          ].map((node) => (
            <g key={node.label} className={node.cls}>
              <circle
                cx={node.x}
                cy={node.y}
                r="17"
                fill="rgba(168, 155, 232, 0.06)"
                stroke="#A89BE8"
                strokeOpacity="0.34"
                strokeWidth="1"
              />
              <rect
                x={node.x - 7}
                y={node.y - 5.5}
                width="14"
                height="11"
                rx="5"
                fill="#DDD8F8"
                fillOpacity="0.82"
              />
              <rect
                x={node.x - 4.8}
                y={node.y - 3.2}
                width="9.6"
                height="6"
                rx="2.6"
                fill="#0A0912"
              />
              <circle cx={node.x - 2} cy={node.y - 0.2} r="1" fill="#F4F2FF" />
              <circle cx={node.x + 2} cy={node.y - 0.2} r="1" fill="#F4F2FF" />
              <text
                x={node.x}
                y={node.y + 30}
                textAnchor="middle"
                fill="#9693A5"
                fillOpacity="0.68"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      )}

      {variant === "studentops" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Structured workflow lanes & organized operational modules */}
          <g stroke="#665B9B" strokeOpacity="0.22" strokeWidth="1">
            <line x1="740" y1="125" x2="1125" y2="125" />
            <line x1="740" y1="215" x2="1125" y2="215" />
            <line x1="740" y1="305" x2="1125" y2="305" />
            <line x1="880" y1="95" x2="880" y2="350" strokeDasharray="3 6" />
            <line x1="1020" y1="95" x2="1020" y2="350" strokeDasharray="3 6" />
          </g>

          <rect
            x="764"
            y="108"
            width="92"
            height="34"
            rx="6"
            fill="rgba(168, 155, 232, 0.08)"
            stroke="#A89BE8"
            strokeOpacity="0.32"
            className="env-slide-a"
          />
          <rect
            x="904"
            y="198"
            width="92"
            height="34"
            rx="6"
            fill="rgba(168, 155, 232, 0.1)"
            stroke="#A89BE8"
            strokeOpacity="0.38"
            className="env-slide-b"
          />
          <rect
            x="1038"
            y="288"
            width="78"
            height="34"
            rx="6"
            fill="rgba(102, 91, 155, 0.14)"
            stroke="#C7BEF6"
            strokeOpacity="0.36"
            className="env-slide-c"
          />

          {/* Human approval gate diamond */}
          <g className="env-pulse-soft">
            <polygon
              points="950,125 964,139 950,153 936,139"
              fill="rgba(168, 155, 232, 0.14)"
              stroke="#C7BEF6"
              strokeOpacity="0.5"
              strokeWidth="1.1"
            />
            <circle cx="950" cy="139" r="3" fill="#F0EFF5" fillOpacity="0.72" />
          </g>
        </svg>
      )}

      {variant === "petronarm" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Fluid laminar pathways & abstract filtration particles */}
          <path
            d="M 650 130 C 780 95, 920 185, 1180 130"
            stroke="#A89BE8"
            strokeOpacity="0.26"
            strokeWidth="1.2"
            className="env-flow-line"
          />
          <path
            d="M 650 205 C 800 170, 930 260, 1180 205"
            stroke="#8F82D6"
            strokeOpacity="0.22"
            strokeWidth="1.1"
            className="env-flow-line env-flow-line--delay1"
          />
          <path
            d="M 650 280 C 810 245, 950 325, 1180 280"
            stroke="#665B9B"
            strokeOpacity="0.22"
            strokeWidth="1.1"
            className="env-flow-line env-flow-line--delay2"
          />

          {/* Abstract analytical stage dividers */}
          <line
            x1="840"
            y1="88"
            x2="840"
            y2="330"
            stroke="#A89BE8"
            strokeOpacity="0.16"
            strokeDasharray="2 7"
          />
          <line
            x1="1010"
            y1="88"
            x2="1010"
            y2="330"
            stroke="#A89BE8"
            strokeOpacity="0.16"
            strokeDasharray="2 7"
          />

          {/* Suspended micro-particles drifting smoothly along flow */}
          <circle cx="740" cy="138" r="2.6" fill="#C7BEF6" opacity="0.58" className="env-drift-a" />
          <circle cx="890" cy="212" r="2.1" fill="#A89BE8" opacity="0.52" className="env-drift-b" />
          <circle cx="960" cy="148" r="2.8" fill="#DFD9FF" opacity="0.46" className="env-drift-c" />
          <circle cx="1075" cy="274" r="2.2" fill="#A89BE8" opacity="0.48" className="env-drift-a" />
          <circle cx="810" cy="268" r="2.0" fill="#8F82D6" opacity="0.45" className="env-drift-b" />
        </svg>
      )}

      {variant === "about" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Whisper-quiet ambient orbital horizon behind portrait */}
          <ellipse
            cx="930"
            cy="240"
            rx="280"
            ry="110"
            transform="rotate(-14 930 240)"
            stroke="#A89BE8"
            strokeOpacity="0.15"
            strokeWidth="1"
            className="env-slow-spin"
          />
          <ellipse
            cx="930"
            cy="240"
            rx="210"
            ry="80"
            transform="rotate(20 930 240)"
            stroke="#665B9B"
            strokeOpacity="0.14"
            strokeWidth="0.9"
            className="env-slow-spin-rev"
          />
        </svg>
      )}

      {variant === "expertise" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Connected knowledge constellation */}
          <g stroke="#A89BE8" strokeOpacity="0.2" strokeWidth="1">
            <line x1="760" y1="130" x2="965" y2="105" className="env-signal-path" />
            <line x1="965" y1="105" x2="1085" y2="235" className="env-signal-path env-signal-path--delay1" />
            <line x1="760" y1="130" x2="875" y2="275" className="env-signal-path env-signal-path--delay2" />
            <line x1="875" y1="275" x2="1085" y2="235" className="env-signal-path env-signal-path--delay3" />
            <line x1="965" y1="105" x2="875" y2="275" strokeDasharray="3 5" />
          </g>

          {[
            { x: 760, y: 130, label: "AI Engineering" },
            { x: 965, y: 105, label: "Agentic Systems" },
            { x: 1085, y: 235, label: "Research" },
            { x: 875, y: 275, label: "Software" },
          ].map((hub, idx) => (
            <g key={hub.label} className={idx % 2 === 0 ? "env-float-a" : "env-float-b"}>
              <circle
                cx={hub.x}
                cy={hub.y}
                r="7.5"
                fill="rgba(168, 155, 232, 0.14)"
                stroke="#C7BEF6"
                strokeOpacity="0.45"
              />
              <circle cx={hub.x} cy={hub.y} r="2.6" fill="#F0EFF5" fillOpacity="0.78" />
              <text
                x={hub.x}
                y={hub.y + 20}
                textAnchor="middle"
                fill="#9693A5"
                fillOpacity="0.6"
                fontSize="9.5"
                fontFamily="var(--font-mono)"
              >
                {hub.label}
              </text>
            </g>
          ))}
        </svg>
      )}

      {variant === "contact" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 620"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Minimalist twin signal arcs for connection */}
          <path
            d="M 750 245 Q 920 120 1090 215"
            stroke="#A89BE8"
            strokeOpacity="0.28"
            strokeWidth="1.1"
            className="env-signal-path"
          />
          <path
            d="M 750 245 Q 920 330 1090 215"
            stroke="#665B9B"
            strokeOpacity="0.22"
            strokeWidth="1"
            className="env-signal-path env-signal-path--delay2"
          />
          <circle cx="750" cy="245" r="5" fill="#DFD9FF" fillOpacity="0.6" className="env-pulse-soft" />
          <circle cx="1090" cy="215" r="5" fill="#A89BE8" fillOpacity="0.6" className="env-pulse-soft" />
        </svg>
      )}

      {variant === "canalix" && (
        <svg
          className="living-env-svg"
          viewBox="0 0 1200 720"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
        >
          <ellipse
            cx="600"
            cy="255"
            rx="430"
            ry="145"
            transform="rotate(-14 600 255)"
            stroke="#A89BE8"
            strokeOpacity="0.16"
            strokeWidth="1"
            className="env-slow-spin"
          />
          <ellipse
            cx="600"
            cy="255"
            rx="340"
            ry="112"
            transform="rotate(19 600 255)"
            stroke="#665B9B"
            strokeOpacity="0.15"
            strokeWidth="0.95"
            className="env-slow-spin-rev"
          />
        </svg>
      )}
    </div>
  );
}
