"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CANALIX_CORE_DESTINATION,
  DESTINATION_BY_ID,
  DESTINATIONS,
  type DestinationId,
} from "@/config/destinations";
import {
  MOTION_VARIATIONS,
  PRODUCTION_HYBRID_VARIATION,
} from "@/config/motion";
import { PROFILE_IDENTITY } from "@/config/portfolio-data";
import { shouldPlaySystemAwakening } from "@/lib/motion/system-awakening";
import { isWebGLAvailable } from "@/lib/webgl";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { useViewportTier } from "@/hooks/useViewportTier";
import { OrbitalCanvas } from "@/components/orbital/OrbitalCanvas";
import { DestinationIndexMenu } from "@/components/portfolio/DestinationShell";

const INTRO_SESSION_KEY = "ali_portfolio_orbital_intro_played";

export function ProductionOrbitalHero() {
  const router = useRouter();
  const metrics = useViewportTier();
  const {
    prefersReducedMotion: prefersReduced,
    userPaused: paused,
    motionReduced: systemReducedMotion,
    toggleMotionPause,
  } = useMotionPreference();

  const [hoveredId, setHoveredId] = useState<DestinationId | null>(null);
  const [selectedId, setSelectedId] = useState<DestinationId | null>(null);
  const [coreHovered, setCoreHovered] = useState(false);
  const [coreFocused, setCoreFocused] = useState(false);
  const [isTransitioningOut, setIsTransitioningOut] = useState(false);
  const [shortcutsEnabled, setShortcutsEnabled] = useState(true);
  const [resetCounter, setResetCounter] = useState(0);
  const [awakeningActive, setAwakeningActive] = useState(false);
  const [awakeningPhase, setAwakeningPhase] = useState<
    "pending" | "signal" | "canalix" | "network" | "motion" | "done"
  >("pending");
  const [introSkipped, setIntroSkipped] = useState(false);

  const navTimerRef = useRef<number | null>(null);
  const fadeTimerRef = useRef<number | null>(null);

  const introChecked = useRef(false);

  // Establish initial visual state BEFORE first browser paint to eliminate any HUD flash
  useLayoutEffect(() => {
    if (
      systemReducedMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setAwakeningActive(false);
      setAwakeningPhase("done");
      return;
    }
    if (introChecked.current) return;
    introChecked.current = true;

    let sessionPlayed = false;
    try {
      sessionPlayed = Boolean(window.sessionStorage.getItem(INTRO_SESSION_KEY));
    } catch {
      sessionPlayed = false;
    }

    const canPlay = shouldPlaySystemAwakening({
      reducedMotion: false,
      userPaused: paused,
      sessionPlayed,
      webglAvailable: isWebGLAvailable(),
    });

    if (!canPlay) {
      setAwakeningActive(false);
      setAwakeningPhase("done");
      return;
    }

    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    } catch {
      // Storage may be unavailable; limit intro to this mount.
    }
    setAwakeningPhase("signal");
    setAwakeningActive(true);
  }, [paused, systemReducedMotion]);

  const handleSkipIntro = useCallback(() => {
    setAwakeningActive(false);
    setAwakeningPhase("done");
    setIntroSkipped(true);
  }, []);

  const handleAwakeningComplete = useCallback(() => {
    setAwakeningActive(false);
    setAwakeningPhase("done");
  }, []);

  const activeVariation = useMemo(() => {
    return {
      ...PRODUCTION_HYBRID_VARIATION,
      enableCinematicIntro: false,
      cameraFocusDuration: MOTION_VARIATIONS.living.cameraFocusDuration,
    };
  }, []);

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
    setCoreFocused(false);
    setCoreHovered(false);
    setIsTransitioningOut(false);
    setResetCounter((c) => c + 1);
  }, [clearPendingTimers]);

  const handleSelectDestination = useCallback(
    (id: DestinationId) => {
      clearPendingTimers();
      setAwakeningActive(false);
      setAwakeningPhase("done");
      setIsTransitioningOut(false);
      setCoreFocused(false);
      setSelectedId(id);
      setHoveredId(null);

      const targetPath = DESTINATION_BY_ID[id].href;
      if (systemReducedMotion) {
        router.push(targetPath);
        return;
      }

      router.prefetch(targetPath);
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

  const handleEnterCanalix = useCallback(() => {
    clearPendingTimers();
    setAwakeningActive(false);
    setAwakeningPhase("done");
    setIsTransitioningOut(false);
    setSelectedId(null);
    setHoveredId(null);
    setCoreFocused(true);

    const targetPath = CANALIX_CORE_DESTINATION.href;
    if (systemReducedMotion) {
      router.push(targetPath);
      return;
    }

    router.prefetch(targetPath);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      setIsTransitioningOut(true);
    }, 480);

    navTimerRef.current = window.setTimeout(() => {
      navTimerRef.current = null;
      router.push(targetPath);
    }, 760);
  }, [clearPendingTimers, router, systemReducedMotion]);

  useEffect(() => {
    window.addEventListener("popstate", handleReset);
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) handleReset();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      window.removeEventListener("popstate", handleReset);
      window.removeEventListener("pageshow", restore);
    };
  }, [handleReset]);

  // Single-key shortcuts (opt-out toggle provided for WCAG 2.1.4 compliance)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.repeat ||
        event.defaultPrevented ||
        event.isComposing ||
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
        if (awakeningActive) {
          handleSkipIntro();
          return;
        }
        handleReset();
        return;
      }

      if (!shortcutsEnabled) return;

      if (event.key === "0" || event.key.toLowerCase() === "r") {
        handleReset();
        return;
      }

      if (event.key.toLowerCase() === "a") {
        handleEnterCanalix();
        return;
      }

      const matched = DESTINATIONS.find((d) => d.shortcutKey === event.key);
      if (matched) {
        handleSelectDestination(matched.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [awakeningActive, handleEnterCanalix, handleReset, handleSelectDestination, handleSkipIntro, shortcutsEnabled]);

  useEffect(() => {
    return () => {
      document.body.style.cursor = "auto";
    };
  }, []);

  const focusedName = coreFocused
    ? CANALIX_CORE_DESTINATION.name
    : selectedId
      ? DESTINATION_BY_ID[selectedId].name
      : coreHovered
        ? `${CANALIX_CORE_DESTINATION.name} — ${CANALIX_CORE_DESTINATION.subtitle}`
        : hoveredId
          ? DESTINATION_BY_ID[hoveredId].name
          : null;

  const liveStatus = awakeningActive
    ? "System Awakening introduction playing. Press Escape or select Skip Intro to enter immediately."
    : introSkipped
      ? "Introduction skipped. Interactive orbital portfolio ready."
      : coreFocused
        ? `Entering ${CANALIX_CORE_DESTINATION.name}.`
        : selectedId
          ? `Entering ${DESTINATION_BY_ID[selectedId].name}.`
          : "Interactive orbital portfolio ready. Select a node, enter Canalix Agent at the center, or open Index.";

  const hudState =
    awakeningPhase === "pending"
      ? "pending"
      : !awakeningActive || awakeningPhase === "motion" || awakeningPhase === "done"
        ? "visible"
        : "hidden";

  const coreLabel = useMemo(
    () => ({
      title: CANALIX_CORE_DESTINATION.name,
      subtitle: CANALIX_CORE_DESTINATION.subtitle,
    }),
    [],
  );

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

      {!prefersReduced && (
        <button className="skip-link" type="button" aria-pressed={paused}
          onClick={toggleMotionPause}>
          {paused ? "Resume orbital motion" : "Pause orbital motion"}
        </button>
      )}

      <p className="sr-only" aria-live="polite">
        {liveStatus}
      </p>

      {/* Full-viewport Hybrid Orbital System with 3D Canalix Core Companion */}
      <OrbitalCanvas
        metrics={metrics}
        variation={activeVariation}
        hoveredId={hoveredId}
        selectedId={selectedId}
        coreFocused={coreFocused}
        showCanalixCore
        coreLabel={coreLabel}
        resetCounter={resetCounter}
        cinematicTrigger={0}
        reducedMotion={systemReducedMotion}
        awakeningActive={awakeningActive}
        onAwakeningPhase={setAwakeningPhase}
        onAwakeningComplete={handleAwakeningComplete}
        onHover={setHoveredId}
        onCoreHoverChange={setCoreHovered}
        onSelect={handleSelectDestination}
        onReset={handleReset}
        onCoreActivate={handleEnterCanalix}
      />

      {/* Minimal integrated top identity + unobtrusive Index & Resume */}
      <header
        className="orbital-home-header"
        data-awakening-hud={hudState}
      >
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
            onSelectCore={handleEnterCanalix}
          />
        </div>
      </header>

      {/* Minimal integrated bottom caption & keyboard-accessible destination strip */}
      <footer
        className="orbital-home-footer"
        data-awakening-hud={hudState}
      >
        <div className="orbital-caption">
          <p className="orbital-concept">{PROFILE_IDENTITY.concept}</p>
          <p className="orbital-cue">
            {focusedName
              ? coreFocused
                ? `Entering ${focusedName}`
                : `Focusing ${focusedName}`
              : "Select a node (1–6) or meet Canalix Agent at the center (A)"}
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
        data-awakening-hud={hudState}
        aria-label="Direct portfolio destinations"
      >
        <Link
          href={CANALIX_CORE_DESTINATION.href}
          prefetch={false}
          className="orbital-touch-link orbital-touch-link-core"
          onMouseEnter={() => setCoreHovered(true)}
          onMouseLeave={() => setCoreHovered(false)}
          onFocus={() => setCoreHovered(true)}
          onBlur={() => setCoreHovered(false)}
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              handleEnterCanalix();
            }
          }}
        >
          {CANALIX_CORE_DESTINATION.name}
        </Link>
        {DESTINATIONS.map((dest) => (
          <Link
            key={dest.id}
            href={dest.href}
            prefetch={false}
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

      {awakeningActive && (
        <button
          type="button"
          className="awakening-skip-btn"
          onClick={handleSkipIntro}
          aria-label="Skip System Awakening introduction"
        >
          Skip Intro <span className="awakening-skip-key" aria-hidden="true">Esc</span>
        </button>
      )}

      {/* Seamless obsidian transition veil into destination route */}
      <div
        className="orbital-route-veil"
        data-active={isTransitioningOut ? "true" : "false"}
        aria-hidden="true"
      />
    </main>
  );
}
