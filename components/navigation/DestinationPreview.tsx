"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  DESTINATION_BY_ID,
  DESTINATIONS,
  type DestinationId,
} from "@/config/destinations";
import { MOTION_TIMING } from "@/config/motion";
import { ORBIT_BY_DESTINATION } from "@/config/orbital";

interface DestinationPreviewProps {
  selectedId: DestinationId | null;
  reducedMotion: boolean;
  onClose: () => void;
  onSelect: (id: DestinationId) => void;
}

export function DestinationPreview({
  selectedId,
  reducedMotion,
  onClose,
  onSelect,
}: DestinationPreviewProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!selectedId || !panelRef.current) return;

    const panel = panelRef.current;
    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(panel, { autoAlpha: 1, x: 0, y: 0 });
        return;
      }

      gsap.fromTo(
        panel,
        { autoAlpha: 0, x: 24 },
        {
          autoAlpha: 1,
          x: 0,
          duration: MOTION_TIMING.previewEnter,
          ease: MOTION_TIMING.uiEase,
        },
      );
    }, panelRef);

    // Move focus to close button for predictable keyboard navigation
    closeButtonRef.current?.focus();

    return () => {
      ctx.revert();
    };
  }, [selectedId, reducedMotion]);

  if (!selectedId) {
    return null;
  }

  const destination = DESTINATION_BY_ID[selectedId];
  const orbit = ORBIT_BY_DESTINATION[selectedId];
  const currentIdx = DESTINATIONS.findIndex((d) => d.id === selectedId);
  const prevDest =
    DESTINATIONS[(currentIdx - 1 + DESTINATIONS.length) % DESTINATIONS.length];
  const nextDest = DESTINATIONS[(currentIdx + 1) % DESTINATIONS.length];

  const inclinationDeg = Math.round((orbit.inclination * 180) / Math.PI);
  const rotationDeg = Math.round((orbit.rotation * 180) / Math.PI);

  return (
    <aside
      ref={panelRef}
      className="preview-panel"
      role="dialog"
      aria-modal="false"
      aria-labelledby="preview-destination-title"
    >
      <div>
        <div className="preview-header">
          <div>
            <p className="preview-kind">{destination.category}</p>
            <h2 id="preview-destination-title" className="preview-title">
              {destination.name}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            className="preview-close-btn"
            onClick={onClose}
            aria-label="Close destination preview and return to orbit"
          >
            Esc
          </button>
        </div>

        <div className="preview-body">
          <p className="preview-summary">{destination.previewSummary}</p>

          <p className="preview-placeholder-note">{destination.phaseNote}</p>

          <dl className="preview-meta-grid">
            <div className="preview-meta-item">
              <dt className="preview-meta-label">Orbital radius</dt>
              <dd className="preview-meta-value">{orbit.radius.toFixed(2)} u</dd>
            </div>
            <div className="preview-meta-item">
              <dt className="preview-meta-label">Eccentricity</dt>
              <dd className="preview-meta-value">
                {orbit.eccentricity.toFixed(3)}
              </dd>
            </div>
            <div className="preview-meta-item">
              <dt className="preview-meta-label">Inclination / Plane</dt>
              <dd className="preview-meta-value">
                {inclinationDeg}° / {rotationDeg}°
              </dd>
            </div>
            <div className="preview-meta-item">
              <dt className="preview-meta-label">Node geometry</dt>
              <dd className="preview-meta-value">{orbit.nodeGeometry}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="preview-footer">
        <button
          type="button"
          className="preview-return-btn"
          onClick={onClose}
        >
          Return to orbit
        </button>

        <div className="preview-step-controls" aria-label="Cycle destinations">
          <button
            type="button"
            className="preview-step-btn"
            onClick={() => onSelect(prevDest.id)}
            aria-label={`Previous destination: ${prevDest.name}`}
          >
            Prev
          </button>
          <button
            type="button"
            className="preview-step-btn"
            onClick={() => onSelect(nextDest.id)}
            aria-label={`Next destination: ${nextDest.name}`}
          >
            Next
          </button>
        </div>
      </div>
    </aside>
  );
}
