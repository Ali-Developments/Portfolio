"use client";

import {
  VARIATION_LIST,
  type MotionVariationConfig,
  type MotionVariationId,
} from "@/config/motion";

interface MotionLabHUDProps {
  activeVariation: MotionVariationConfig;
  reducedMotionOverride: boolean;
  systemReducedMotion: boolean;
  hasSelection: boolean;
  onSelectVariation: (id: MotionVariationId) => void;
  onReplayCinematic: () => void;
  onToggleReducedMotion: () => void;
  onResetView: () => void;
}

export function MotionLabHUD({
  activeVariation,
  reducedMotionOverride,
  systemReducedMotion,
  hasSelection,
  onSelectVariation,
  onReplayCinematic,
  onToggleReducedMotion,
  onResetView,
}: MotionLabHUDProps) {
  const effectiveReduced = systemReducedMotion || reducedMotionOverride;

  return (
    <>
      <header className="hud-header">
        <div className="hud-identity">
          <h1 className="hud-name">Ali Mostafa</h1>
          <p className="hud-sub">Orbital Motion Lab / Phase 1</p>
        </div>

        <div className="hud-controls">
          <div
            className="variation-switcher"
            role="group"
            aria-label="Motion concept variations"
          >
            {VARIATION_LIST.map((variant) => {
              const isSelected = variant.id === activeVariation.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  className="variation-btn"
                  aria-pressed={isSelected}
                  onClick={() => onSelectVariation(variant.id)}
                >
                  <span className="variation-code" aria-hidden="true">
                    {variant.code}
                  </span>
                  <span>{variant.shortLabel}</span>
                </button>
              );
            })}
          </div>

          {activeVariation.enableCinematicIntro && !effectiveReduced && (
            <button
              type="button"
              className="hud-pill-btn"
              onClick={onReplayCinematic}
              aria-label="Replay cinematic formation timeline"
            >
              Replay intro
            </button>
          )}

          <button
            type="button"
            className="hud-pill-btn"
            aria-pressed={effectiveReduced}
            onClick={onToggleReducedMotion}
            disabled={systemReducedMotion}
            title={
              systemReducedMotion
                ? "System reduced-motion preference is active"
                : "Toggle reduced motion preview"
            }
          >
            {effectiveReduced ? "Motion reduced" : "Reduce motion"}
          </button>
        </div>
      </header>

      <div className="hud-footer">
        <div className="hud-cue" aria-live="polite">
          <p className="hud-variation-note">{activeVariation.description}</p>
          <p className="hud-hint">
            Drag to orbit, hover or press 1–6 to focus, R to reset
          </p>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-pill-btn"
            onClick={onResetView}
            aria-label={
              hasSelection
                ? "Return to full orbital overview"
                : "Reset orbital camera position"
            }
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M13.5 8a5.5 5.5 0 1 1-1.42-3.7M13.5 2.75v2.75h-2.75"
                stroke="currentColor"
                strokeWidth="1.35"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{hasSelection ? "Return to orbit" : "Reset view"}</span>
          </button>
        </div>
      </div>
    </>
  );
}
