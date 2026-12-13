"use client";

import { useMemo } from "react";
import { DESTINATION_BY_ID, type DestinationId } from "@/config/destinations";
import { ORBITS } from "@/config/orbital";
import { projectOrbitPoint2D, sampleOrbitPoints2D } from "@/lib/orbital-math";

interface WebGLFallbackProps {
  hoveredId: DestinationId | null;
  selectedId: DestinationId | null;
  onHover: (id: DestinationId | null) => void;
  onSelect: (id: DestinationId) => void;
  onReset: () => void;
}

export function WebGLFallback({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
  onReset,
}: WebGLFallbackProps) {
  const projected = useMemo(
    () =>
      ORBITS.map((orbit) => ({
        orbit,
        destination: DESTINATION_BY_ID[orbit.destinationId],
        path: sampleOrbitPoints2D(orbit, 96, 48, 280, 220),
        node: projectOrbitPoint2D(orbit, orbit.phaseOffset, 48, 280, 220),
      })),
    [],
  );

  const activeId = selectedId ?? hoveredId;

  return (
    <div
      className="canvas-layer"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <svg
        viewBox="0 0 560 440"
        style={{ width: "min(680px, 92vw)", height: "auto", overflow: "visible" }}
        role="group"
        aria-label="Fallback 2D vector orbital navigation map"
      >
        {projected.map(({ orbit, path }) => {
          const isHighlighted = activeId === orbit.destinationId;
          const isDimmed = activeId !== null && !isHighlighted;
          return (
            <path
              key={orbit.id}
              d={path}
              fill="none"
              stroke={isHighlighted ? "#DFD9FF" : orbit.lineColor}
              strokeWidth={isHighlighted ? 1.5 : 0.95}
              strokeOpacity={isHighlighted ? 0.95 : isDimmed ? 0.2 : 0.58}
            />
          );
        })}

        {/* Central core reset control */}
        <g
          role="button"
          tabIndex={0}
          aria-label="Reset orbital view"
          onClick={onReset}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onReset();
            }
          }}
          style={{ cursor: "pointer" }}
        >
          <circle
            cx="280"
            cy="220"
            r="34"
            fill="rgba(168, 155, 232, 0.08)"
            stroke="#A89BE8"
            strokeOpacity="0.48"
            strokeWidth="0.9"
          />
          <circle
            cx="280"
            cy="220"
            r="19"
            fill="none"
            stroke="#C7BEF6"
            strokeOpacity="0.4"
            strokeWidth="0.8"
          />
          <circle cx="280" cy="220" r="3.5" fill="#F0EFF5" />
        </g>

        {/* Interactive nodes */}
        {projected.map(({ destination, node }) => {
          const isHighlighted = activeId === destination.id;
          const labelX =
            destination.labelAlign === "left" ? node.x - 16 : node.x + 16;
          return (
            <g
              key={destination.id}
              role="button"
              tabIndex={0}
              aria-label={`Open ${destination.name}`}
              onMouseEnter={() => onHover(destination.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onSelect(destination.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(destination.id);
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <circle cx={node.x} cy={node.y} r="24" fill="transparent" />
              <circle
                cx={node.x}
                cy={node.y}
                r={isHighlighted ? 12 : 9}
                fill="rgba(168, 155, 232, 0.14)"
                stroke="#A89BE8"
                strokeWidth="0.9"
              />
              <circle cx={node.x} cy={node.y} r="3.6" fill="#F4F2FF" />
              <text
                x={labelX}
                y={node.y + 4}
                textAnchor={destination.labelAlign === "left" ? "end" : "start"}
                fill={isHighlighted ? "#F0EFF5" : "#C5C1D6"}
                fontSize="12"
                fontFamily="var(--font-display)"
              >
                {destination.name}
              </text>
            </g>
          );
        })}
      </svg>

      <p
        style={{
          marginTop: "12px",
          fontFamily: "var(--font-mono)",
          fontSize: "0.72rem",
          color: "var(--color-text-secondary)",
        }}
      >
        WebGL unavailable — interactive vector orbital fallback active.
      </p>
    </div>
  );
}
