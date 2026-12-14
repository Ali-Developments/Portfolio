"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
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
import { DestinationIndexMenu } from "@/components/portfolio/DestinationShell";

const INTRO_SESSION_KEY = "ali_portfolio_orbital_intro_played";

const DESTINATION_ROUTES: Record<DestinationId, string> = {
  "devsim-ai": "/work/devsim-ai",
  "studentops-ai": "/work/studentops-ai",
  "petronarm-ai": "/work/petronarm-ai",
  "about-me": "/about",
  "technical-expertise": "/expertise",
  contact: "/contact",
};

export function ProductionOrbitalHero() {
  const router = useRouter();
  const metrics = useViewportTier();
  const systemReducedMotion = useReducedMotion();

  const [hoveredId, setHoveredId] = useState<DestinationId | null>(null);
  const [selectedId, setSelectedId] = useState<DestinationId | null>(null);
  const [isTransitioningOut, setIsTransitioningOut] = useState(false);
  const [shortcutsEnabled, setShortcutsEnabled] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);
  const [cinematicTrigger, setCinematicTrigger] = useState(0);
  const [playIntroThisSession, setPlayIntroThisSession] = useState(false);

  const navTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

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
      if (!systemReducedMotion) {
        setPlayIntroThisSession(true);
        setCinematicTrigger(1);
      }
    }
  }, [systemReducedMotion]);

  // Prefetch all 6 orbital destination routes for instant arrival after camera sweep
  useEffect(() => {
    Object.values(DESTINATION_ROUTES).forEach((route) => {
      router.prefetch(route);
    });
  }, [router]);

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

  const clearPendingTimers = useCallback(() => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingTimers();
  }, [clearPendingTimers]);

  const handleReset = useCallback(() => {
    clearPendingTimers();
    setSelectedId(null);
    setHoveredId(null);
    setIsTransitioningOut(false);
    setResetCounter((c) => c + 1);
  }, [clearPendingTimers]);

  const handleSelectDestination = useCallback(
    (id: DestinationId) => {
      clearPendingTimers();
      setSelectedId(id);
      setHoveredId(null);

      const targetPath = DESTINATION_ROUTES[id];
      if (systemReducedMotion) {
        router.push(targetPath);
        return;
      }

      // Let camera glide smoothly into the selected orbital node before veiled handoff
      fadeTimerRef.current = window.setTimeout(() => {
        fadeTimerRef.current = null;
        setIsTransitioningOut(true);
      }, 480);

      navTimerRef.current = window.setTimeout(() => {
        navTimerRef.current = null;
        router.push(targetPath);
      }, 760);
    },
    [clearPendingTimers, router, systemReducedMotion],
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

  const focusedName = selectedId
    ? DESTINATION_BY_ID[selectedId].name
    : hoveredId
      ? DESTINATION_BY_ID[hoveredId].name
      : null;

  const liveStatus = selectedId
    ? `Entering ${DESTINATION_BY_ID[selectedId].name}.`
    : "Interactive orbital portfolio ready. Select a node or open Index.";

  return (
    <main className="orbital-home-stage" aria-label="Ali Mostafa Orbital Portfolio">
      <a className="skip-link" href="#orbital-a11y-fallback">
        Skip to accessible destination links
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

      {/* Full-viewport Hybrid Orbital System */}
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

      {/* Minimal integrated top identity + unobtrusive Index & Resume */}
      <header className="orbital-home-header">
        <div className="orbital-identity">
          <h1 className="orbital-identity-name">{PROFILE_IDENTITY.name}</h1>
          <p className="orbital-identity-role">
            {PROFILE_IDENTITY.role} — {PROFILE_IDENTITY.specialization}
          </p>
        </div>

        <div className="orbital-home-controls">
          <Link href="/resume" className="minimal-control-btn">
            Resume
          </Link>
          <DestinationIndexMenu
            variant="orbital"
            onSelectOrbit={handleSelectDestination}
          />
        </div>
      </header>

      {/* Minimal integrated bottom caption & keyboard-accessible destination strip */}
      <footer className="orbital-home-footer">
        <div className="orbital-caption">
          <p className="orbital-concept">{PROFILE_IDENTITY.concept}</p>
          <p className="orbital-cue">
            {focusedName
              ? `Focusing ${focusedName}`
              : "Drag to orbit, select a node to enter, or press 1–6"}
          </p>
        </div>

        <div className="orbital-footer-right">
          <button
            type="button"
            className="minimal-control-btn"
            onClick={handleReset}
            aria-label="Reset orbital view"
          >
            Reset view
          </button>
        </div>
      </footer>

      {/* Screen-reader & keyboard-accessible direct route links (also visible compactly on narrow touch viewports) */}
      <nav
        id="orbital-a11y-fallback"
        className="orbital-touch-rail"
        aria-label="Direct portfolio destinations"
      >
        {DESTINATIONS.map((dest) => (
          <Link
            key={dest.id}
            href={DESTINATION_ROUTES[dest.id]}
            className="orbital-touch-link"
            onMouseEnter={() => setHoveredId(dest.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => setHoveredId(dest.id)}
            onBlur={() => setHoveredId(null)}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                handleSelectDestination(dest.id);
              }
            }}
          >
            {dest.shortName}
          </Link>
        ))}
      </nav>

      {/* Seamless obsidian transition veil into destination route */}
      <div
        className="orbital-route-veil"
        data-active={isTransitioningOut ? "true" : "false"}
        aria-hidden="true"
      />
    </main>
  );
}
