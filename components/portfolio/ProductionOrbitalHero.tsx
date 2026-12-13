"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DESTINATION_BY_ID,
  DESTINATIONS,
  type DestinationId,
} from "@/config/destinations";
import {
  MOTION_VARIATIONS,
  PRODUCTION_HYBRID_VARIATION,
} from "@/config/motion";
import { PROFILE_IDENTITY } from "@/config/portfolio-data";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useViewportTier } from "@/hooks/useViewportTier";
import { OrbitalCanvas } from "@/components/orbital/OrbitalCanvas";

const INTRO_SESSION_KEY = "ali_portfolio_orbital_intro_played";

const DESTINATION_TARGETS: Record<
  DestinationId,
  { type: "route"; path: string } | { type: "section"; hash: string }
> = {
  "devsim-ai": { type: "route", path: "/work/devsim-ai" },
  "studentops-ai": { type: "route", path: "/work/studentops-ai" },
  "petronarm-ai": { type: "route", path: "/work/petronarm-ai" },
  "about-me": { type: "section", hash: "#about" },
  "technical-expertise": { type: "section", hash: "#expertise" },
  contact: { type: "section", hash: "#contact" },
};

export function ProductionOrbitalHero() {
  const router = useRouter();
  const metrics = useViewportTier();
  const systemReducedMotion = useReducedMotion();

  const [hoveredId, setHoveredId] = useState<DestinationId | null>(null);
  const [selectedId, setSelectedId] = useState<DestinationId | null>(null);
  const [shortcutsEnabled, setShortcutsEnabled] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);
  const [cinematicTrigger, setCinematicTrigger] = useState(0);
  const [playIntroThisSession, setPlayIntroThisSession] = useState(false);

  const navTimerRef = useRef<number | null>(null);

  // Play Variation C's cinematic formation intro once per browsing session
  useEffect(() => {
    try {
      const alreadyPlayed = window.sessionStorage.getItem(INTRO_SESSION_KEY);
      if (!alreadyPlayed && !systemReducedMotion) {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        setPlayIntroThisSession(true);
        setCinematicTrigger(1);
      }
    } catch {
      // sessionStorage may be blocked in restricted browsing modes
      if (!systemReducedMotion) {
        setPlayIntroThisSession(true);
        setCinematicTrigger(1);
      }
    }
  }, [systemReducedMotion]);

  const activeVariation = useMemo(() => {
    if (playIntroThisSession) {
      return PRODUCTION_HYBRID_VARIATION;
    }
    return {
      ...PRODUCTION_HYBRID_VARIATION,
      enableCinematicIntro: false,
      cameraFocusDuration: MOTION_VARIATIONS.living.cameraFocusDuration,
    };
  }, [playIntroThisSession]);

  const clearPendingNav = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingNav();
  }, [clearPendingNav]);

  const handleReset = useCallback(() => {
    clearPendingNav();
    setSelectedId(null);
    setHoveredId(null);
    setResetCounter((c) => c + 1);
  }, [clearPendingNav]);

  const handleSelectDestination = useCallback(
    (id: DestinationId) => {
      clearPendingNav();
      setSelectedId(id);
      setHoveredId(null);

      const target = DESTINATION_TARGETS[id];
      const delayMs = systemReducedMotion ? 40 : 680;

      navTimerRef.current = window.setTimeout(() => {
        navTimerRef.current = null;
        if (target.type === "route") {
          router.push(target.path);
        } else {
          const section = document.querySelector(target.hash);
          section?.scrollIntoView({
            behavior: systemReducedMotion ? "auto" : "smooth",
            block: "start",
          });
          setSelectedId(null);
          setResetCounter((c) => c + 1);
        }
      }, delayMs);
    },
    [clearPendingNav, router, systemReducedMotion],
  );

  // Single-key shortcuts (opt-out toggle provided for WCAG 2.1.4 compliance)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement ||
        (event.target instanceof HTMLElement && event.target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "Escape") {
        handleReset();
        return;
      }

      if (!shortcutsEnabled) return;

      if (event.key === "0" || event.key.toLowerCase() === "r") {
        handleReset();
        return;
      }

      const matched = DESTINATIONS.find((d) => d.shortcutKey === event.key);
      if (matched) {
        handleSelectDestination(matched.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleReset, handleSelectDestination, shortcutsEnabled]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const liveStatus = selectedId
    ? `Navigating to ${DESTINATION_BY_ID[selectedId].name}.`
    : "Interactive orbital portfolio hero ready.";

  return (
    <section
      id="top"
      className="hero-stage"
      aria-label="Interactive orbital hero navigation"
    >
      <a className="skip-link" href="#work">
        Skip to selected work
      </a>
      <button
        type="button"
        className="skip-link"
        aria-pressed={shortcutsEnabled}
        onClick={() => setShortcutsEnabled((v) => !v)}
      >
        {shortcutsEnabled
          ? "Disable single-key shortcuts"
          : "Enable single-key shortcuts"}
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
        reducedMotion={systemReducedMotion}
        onHover={setHoveredId}
        onSelect={handleSelectDestination}
        onReset={handleReset}
      />

      {selectedId && (
        <div className="hero-transition-banner" role="status">
          Focusing {DESTINATION_BY_ID[selectedId].name}…
        </div>
      )}

      <div className="hero-overlay-bottom">
        <div className="hero-copy-block">
          <p className="hero-kicker">
            {PROFILE_IDENTITY.role} / {PROFILE_IDENTITY.specialization}
          </p>
          <h1 className="hero-title">{PROFILE_IDENTITY.heroStatement}</h1>
          <p className="hero-sub">{PROFILE_IDENTITY.concept}</p>
        </div>

        <nav
          className="hero-orbital-nav"
          aria-label="Orbital destinations"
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
                onMouseEnter={() => setHoveredId(dest.id)}
                onMouseLeave={() => setHoveredId(null)}
                onFocus={() => setHoveredId(dest.id)}
                onBlur={() => setHoveredId(null)}
                onClick={() => handleSelectDestination(dest.id)}
              >
                <span className="dest-nav-dot" aria-hidden="true" />
                <span>{dest.shortName}</span>
              </button>
            );
          })}
        </nav>

        <div className="hero-right-actions">
          <button
            type="button"
            className="hud-pill-btn"
            onClick={handleReset}
            aria-label="Reset orbital view"
          >
            Reset view
          </button>
          <a href="#work" className="hero-scroll-link">
            <span>Selected work</span>
            <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
