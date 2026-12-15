"use client";

import type { DestinationConfig, DestinationId } from "@/config/destinations";
import { DESTINATIONS } from "@/config/destinations";

export interface ProjectedLabelRefs {
  nodes: (HTMLDivElement | null)[];
  core: HTMLDivElement | null;
}

interface ProjectedLabelsProps {
  labelRefs: React.MutableRefObject<ProjectedLabelRefs>;
  hoveredId: DestinationId | null;
  selectedId: DestinationId | null;
  coreHovered: boolean;
  coreFocused?: boolean;
  coreLabel?: {
    title: string;
    subtitle?: string;
  };
  isMobile: boolean;
  onSelect?: (id: DestinationId) => void;
}

export function ProjectedLabels({
  labelRefs,
  hoveredId,
  selectedId,
  coreHovered,
  coreFocused = false,
  coreLabel,
  isMobile,
  onSelect,
}: ProjectedLabelsProps) {
  const activeId = selectedId ?? hoveredId;
  const showCoreLabel = coreHovered || coreFocused;

  return (
    <div
      className="projected-labels-layer"
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 5,
      }}
    >
      {DESTINATIONS.map((dest: DestinationConfig, index: number) => {
        const isActive = hoveredId === dest.id || selectedId === dest.id;
        const isDimmed = (activeId !== null && !isActive) || showCoreLabel;
        const isSelected = selectedId === dest.id;
        const visible = !isSelected && !coreFocused;

        return (
          <div
            key={dest.id}
            ref={(el) => {
              labelRefs.current.nodes[index] = el;
            }}
            className="projected-node-label"
            data-active={isActive ? "true" : "false"}
            data-mobile={isMobile ? "true" : "false"}
            onClick={isMobile && visible && onSelect ? () => onSelect(dest.id) : undefined}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              pointerEvents: isMobile && visible ? "auto" : "none",
              cursor: isMobile && visible ? "pointer" : "default",
              opacity: visible ? (isActive ? 1 : isDimmed ? 0.2 : 0.88) : 0,
              transition:
                "opacity 240ms var(--ease-architectural)",
              willChange: "transform",
            }}
          >
            <div className="node-label-anchor">
              <span className="node-label-leader" />
              <span>
                <span className="node-label-text">{dest.name}</span>
                {isActive && (
                  <span className="node-label-category">{dest.category}</span>
                )}
              </span>
            </div>
          </div>
        );
      })}

      <div
        ref={(el) => {
          labelRefs.current.core = el;
        }}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          opacity: showCoreLabel ? 1 : 0,
          transition: "opacity 220ms var(--ease-architectural)",
          willChange: "transform",
        }}
      >
        {coreLabel ? (
          <div className="core-tooltip-card">
            <span className="core-tooltip-title">{coreLabel.title}</span>
            {coreLabel.subtitle && (
              <span className="core-tooltip-sub">{coreLabel.subtitle}</span>
            )}
          </div>
        ) : (
          <div
            style={{
              transform: "translate(-50%, 26px)",
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              color: "var(--color-text-primary)",
              background: "rgba(22, 27, 41, 0.9)",
              border: "1px solid rgba(145, 182, 232, 0.36)",
              borderRadius: "4px",
              padding: "4px 9px",
              whiteSpace: "nowrap",
            }}
          >
            {selectedId ? "Return to center" : "Reset orbital view"}
          </div>
        )}
      </div>
    </div>
  );
}
