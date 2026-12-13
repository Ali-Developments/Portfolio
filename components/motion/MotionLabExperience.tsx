"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DESTINATION_BY_ID,
  DESTINATIONS,
  type DestinationId,
} from "@/config/destinations";
import {
  MOTION_VARIATIONS,
  type MotionVariationId,
} from "@/config/motion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useViewportTier } from "@/hooks/useViewportTier";
import { AccessibleNavBar } from "@/components/navigation/AccessibleNavBar";
import { DestinationPreview } from "@/components/navigation/DestinationPreview";
import { MotionLabHUD } from "@/components/navigation/MotionLabHUD";
import { OrbitalCanvas } from "@/components/orbital/OrbitalCanvas";

export function MotionLabExperience() {
  const metrics = useViewportTier();
  const systemReducedMotion = useReducedMotion();

  const [variationId, setVariationId] = useState<MotionVariationId>("elegant");
  const [hoveredId, setHoveredId] = useState<DestinationId | null>(null);
  const [selectedId, setSelectedId] = useState<DestinationId | null>(null);
  const [reducedMotionOverride, setReducedMotionOverride] = useState(false);
  const [shortcutsEnabled, setShortcutsEnabled] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);
  const [cinematicTrigger, setCinematicTrigger] = useState(0);

  const effectiveReducedMotion = systemReducedMotion || reducedMotionOverride;
  const activeVariation = MOTION_VARIATIONS[variationId];

  const handleSelectVariation = useCallback((id: MotionVariationId) => {
    setVariationId(id);
    setSelectedId(null);
    setHoveredId(null);
    if (id === "cinematic") {
      setCinematicTrigger((c) => c + 1);
    } else {
      setResetCounter((c) => c + 1);
    }
  }, []);

  const handleReplayCinematic = useCallback(() => {
    setSelectedId(null);
    setHoveredId(null);
    setCinematicTrigger((c) => c + 1);
  }, []);

  const handleSelectDestination = useCallback((id: DestinationId) => {
    setSelectedId(id);
    setHoveredId(null);
  }, []);

  const handleReset = useCallback(() => {
    setSelectedId(null);
    setHoveredId(null);
    setResetCounter((c) => c + 1);
  }, []);

  // Keyboard shortcuts: 1-6 focus destinations, Esc/R/0 return & reset
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (!shortcutsEnabled && event.key !== "Escape") ||
        event.defaultPrevented ||
        event.repeat ||
        event.isComposing ||
        (event.target instanceof HTMLElement && event.target.isContentEditable) ||
        event.target instanceof HTMLSelectElement ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (event.key === "Escape" || event.key === "0" || event.key.toLowerCase() === "r") {
        handleReset();
        return;
      }

      const matched = DESTINATIONS.find((d) => d.shortcutKey === event.key);
      if (matched) {
        handleSelectDestination(matched.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleReset, handleSelectDestination, shortcutsEnabled]);

  // Clean up pointer cursor on unmount
  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const liveStatus = selectedId
    ? `Focused on ${DESTINATION_BY_ID[selectedId].name}. Press Escape to return to the orbital overview.`
    : `Viewing ${activeVariation.label} variation.`;

  return (
    <main
      className="orbital-stage"
      data-reduced={effectiveReducedMotion}
      onFocusCapture={(event) => {
        // The mobile sheet covers the dock. Reveal it before keyboard focus lands there.
        if (selectedId && metrics.tier === "mobile" &&
            event.target.closest(".dest-nav, .hud-footer, svg[role=group]")) {
          handleReset();
        }
      }}
    >
      <a className="skip-link" href="#accessible-destinations">
        Skip to destination navigation
      </a>
      <button
        type="button"
        className="skip-link"
        aria-pressed={shortcutsEnabled}
        onClick={() => setShortcutsEnabled((enabled) => !enabled)}
      >
        Single-key shortcuts {shortcutsEnabled ? "on" : "off"}
      </button>

      <p className="sr-only" aria-live="polite">
        {liveStatus}
      </p>

      <OrbitalCanvas
        metrics={metrics}
        variation={activeVariation}
        hoveredId={hoveredId}
        selectedId={selectedId}
        resetCounter={resetCounter}
        cinematicTrigger={cinematicTrigger}
        reducedMotion={effectiveReducedMotion}
        onHover={setHoveredId}
        onSelect={handleSelectDestination}
        onReset={handleReset}
      />

      <MotionLabHUD
        activeVariation={activeVariation}
        reducedMotionOverride={reducedMotionOverride}
        systemReducedMotion={systemReducedMotion}
        hasSelection={selectedId !== null}
        onSelectVariation={handleSelectVariation}
        onReplayCinematic={handleReplayCinematic}
        onToggleReducedMotion={() => setReducedMotionOverride((v) => !v)}
        onResetView={handleReset}
      />

      <AccessibleNavBar
        hoveredId={hoveredId}
        selectedId={selectedId}
        onHover={setHoveredId}
        onSelect={handleSelectDestination}
      />

      <DestinationPreview
        selectedId={selectedId}
        reducedMotion={effectiveReducedMotion}
        onClose={handleReset}
        onSelect={handleSelectDestination}
      />
    </main>
  );
}
