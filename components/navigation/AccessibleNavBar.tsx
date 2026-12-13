"use client";

import { DESTINATIONS, type DestinationId } from "@/config/destinations";

interface AccessibleNavBarProps {
  hoveredId: DestinationId | null;
  selectedId: DestinationId | null;
  onHover: (id: DestinationId | null) => void;
  onSelect: (id: DestinationId) => void;
}

export function AccessibleNavBar({
  hoveredId,
  selectedId,
  onHover,
  onSelect,
}: AccessibleNavBarProps) {
  return (
    <nav
      id="accessible-destinations"
      className="dest-nav"
      aria-label="Portfolio destinations"
    >
      {DESTINATIONS.map((dest) => {
        const isSelected = selectedId === dest.id;
        const isHovered = hoveredId === dest.id;
        return (
          <button
            key={dest.id}
            type="button"
            className="dest-nav-btn"
            aria-current={isSelected ? "page" : undefined}
            data-hovered={isHovered ? "true" : undefined}
            onMouseEnter={() => onHover(dest.id)}
            onMouseLeave={() => onHover(null)}
            onFocus={() => onHover(dest.id)}
            onBlur={() => onHover(null)}
            onClick={() => onSelect(dest.id)}
          >
            <span className="dest-nav-dot" aria-hidden="true" />
            <span>{dest.shortName}</span>
          </button>
        );
      })}
    </nav>
  );
}
