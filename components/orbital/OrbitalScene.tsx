"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { DESTINATION_BY_ID, type DestinationId } from "@/config/destinations";
import type { MotionVariationConfig } from "@/config/motion";
import { ORBITS } from "@/config/orbital";
import {
  AWAKENING_PHASES,
  NODE_AWAKENING_ORDER,
  createInitialAwakeningChannels,
  createRestingAwakeningChannels,
  snapAwakeningToRest,
  type AwakeningChannels,
} from "@/lib/motion/system-awakening";
import {
  createOrbitQuaternion,
  evaluateOrbitPoint,
  getSemiMinorAxis,
} from "@/lib/orbital-math";
import type { ResponsiveSceneMetrics } from "@/lib/webgl";
import { CameraRig } from "./CameraRig";
import { CentralCore } from "./CentralCore";
import { OrbitalNode } from "./OrbitalNode";
import { OrbitalPath } from "./OrbitalPath";
import type { ProjectedLabelRefs } from "./ProjectedLabels";
import { SignalStreams } from "./SignalStreams";

export interface OrbitalSceneProps {
  metrics: ResponsiveSceneMetrics;
  variation: MotionVariationConfig;
  hoveredId: DestinationId | null;
  selectedId: DestinationId | null;
  coreHovered: boolean;
  coreFocused?: boolean;
  showCanalixCore?: boolean;
  resetCounter: number;
  cinematicTrigger: number;
  reducedMotion: boolean;
  awakeningActive?: boolean;
  onAwakeningPhase?: (phase: "signal" | "canalix" | "network" | "motion" | "done") => void;
  onAwakeningComplete?: () => void;
  labelRefs: React.MutableRefObject<ProjectedLabelRefs>;
  onHover: (id: DestinationId | null) => void;
  onCoreHover: (hovered: boolean) => void;
  onSelect: (id: DestinationId) => void;
  onReset: () => void;
  onCoreActivate?: () => void;
}

// Module-level scratch vectors & arrays for zero-allocation screen projection
const PROJ_VEC = new THREE.Vector3();
const CORE_WORLD = new THREE.Vector3();
const PROJ_SX = new Float32Array(6);
const PROJ_SY = new Float32Array(6);
const PROJ_LEFT = new Uint8Array(6);
const PROJ_VIS = new Uint8Array(6);

export function OrbitalScene({
  metrics,
  variation,
  hoveredId,
  selectedId,
  coreHovered,
  coreFocused = false,
  showCanalixCore = false,
  resetCounter,
  cinematicTrigger,
  reducedMotion,
  awakeningActive = false,
  onAwakeningPhase,
  onAwakeningComplete,
  labelRefs,
  onHover,
  onCoreHover,
  onSelect,
  onReset,
  onCoreActivate,
}: OrbitalSceneProps) {
  const { size, camera } = useThree();
  const assemblyRef = useRef<THREE.Group | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const elapsedRef = useRef(0);

  const angleRefs = useMemo(
    () => ORBITS.map((orbit) => ({ current: orbit.phaseOffset })),
    [],
  );
  const drawProgressRefs = useMemo(
    () => ORBITS.map(() => ({ current: 1 })),
    [],
  );
  const nodeRevealRefs = useMemo(() => ORBITS.map(() => ({ current: 1 })), []);
  const coreRevealRef = useRef(1);
  const signalsRevealRef = useRef(1);
  const awakeningRef = useRef<AwakeningChannels>(createRestingAwakeningChannels());

  const nodePositionsRef = useRef<THREE.Vector3[]>(
    useMemo(() => ORBITS.map((orbit) => {
      const semiMinor = getSemiMinorAxis(orbit.radius, orbit.eccentricity);
      const quat = createOrbitQuaternion(
        orbit.inclination,
        orbit.precession,
        orbit.rotation,
      );
      return evaluateOrbitPoint(
        new THREE.Vector3(),
        orbit.radius,
        semiMinor,
        quat,
        orbit.phaseOffset,
      );
    }), []),
  );

  // Track pointer in normalized viewport coordinates [-1, 1]
  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    const handlePointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerleave", handlePointerLeave);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, []);

  // Centralized Phase 7 System Awakening (3.3s) OR Phase 1 Motion Lab formation timeline
  useEffect(() => {
    // 1. Phase 7 System Awakening choreography (homepage first visit)
    if (awakeningActive && !reducedMotion) {
      const initial = createInitialAwakeningChannels();
      Object.assign(awakeningRef.current, initial);
      coreRevealRef.current = 1;
      signalsRevealRef.current = 0;
      drawProgressRefs.forEach((ref) => {
        ref.current = 0;
      });
      nodeRevealRefs.forEach((ref) => {
        ref.current = 0;
      });

      const ch = awakeningRef.current;
      const tl = gsap.timeline({
        onComplete: () => {
          snapAwakeningToRest(ch);
          signalsRevealRef.current = 1;
          onAwakeningPhase?.("done");
          onAwakeningComplete?.();
        },
      });

      // Scene 1 — The Signal (0.0 – 0.6s): Ice Blue center glow ignites
      tl.call(() => onAwakeningPhase?.("signal"), undefined, 0);
      tl.to(
        ch,
        {
          signalGlow: 0.9,
          duration: 0.42,
          ease: "power2.out",
        },
        0,
      );

      // Scene 2 — Canalix Awakens (0.25 – 1.25s, overlapping smoothly with Scene 1):
      // Reveal silver shell via directional lighting sweep, then ignite & open eyes
      tl.call(() => onAwakeningPhase?.("canalix"), undefined, AWAKENING_PHASES.canalix.start);
      tl.to(
        ch,
        {
          lightReveal: 1,
          coreScale: 1,
          duration: 0.95,
          ease: "power2.out",
        },
        0.22,
      );
      tl.to(
        ch,
        {
          shellGlint: 1,
          duration: 0.34,
          ease: "power2.inOut",
        },
        0.52,
      );
      tl.to(
        ch,
        {
          shellGlint: 0,
          duration: 0.34,
          ease: "power2.out",
        },
        0.86,
      );
      tl.to(
        ch,
        {
          eyeGlow: 1,
          eyeOpen: 1,
          duration: 0.42,
          ease: "power2.out",
        },
        0.58,
      );

      // One continuous cinematic camera pullback across the entire awakening (0.45 – 3.15s)
      tl.to(
        ch,
        {
          cameraPullback: 1,
          duration: 2.7,
          ease: "power2.inOut",
        },
        0.45,
      );

      // Thin luminous Ice Blue circular wavefront expanding outward & dissipating naturally
      tl.to(
        ch,
        {
          pulseOpacity: 0.86,
          duration: 0.24,
          ease: "power2.out",
        },
        0.88,
      );
      tl.to(
        ch,
        {
          pulseRadius: 0.96,
          duration: 1.38,
          ease: "power2.out",
        },
        0.88,
      );
      tl.to(
        ch,
        {
          pulseOpacity: 0,
          duration: 0.65,
          ease: "power2.in",
        },
        1.62,
      );

      // Scene 3 — Network Formation (1.05 – 2.45s, overlapping seamlessly):
      // Outward energy signals travel from Canalix to each of the 6 nodes,
      // progressively drawing each orbit and igniting its destination node on arrival
      tl.call(() => onAwakeningPhase?.("network"), undefined, AWAKENING_PHASES.network.start);
      NODE_AWAKENING_ORDER.forEach((destId, orderIdx) => {
        const orbitIdx = ORBITS.findIndex((o) => o.destinationId === destId);
        if (orbitIdx < 0) return;
        const startAt = 1.02 + orderIdx * 0.095;
        tl.to(
          ch.spokeProgress,
          {
            [orbitIdx]: 1,
            duration: 0.56,
            ease: "power2.out",
          },
          startAt,
        );
        tl.to(
          drawProgressRefs[orbitIdx],
          {
            current: 1,
            duration: 0.72,
            ease: "power2.inOut",
          },
          startAt + 0.14,
        );
        tl.to(
          nodeRevealRefs[orbitIdx],
          {
            current: 1,
            duration: 0.4,
            ease: "back.out(1.3)",
          },
          startAt + 0.42,
        );
      });

      tl.to(
        signalsRevealRef,
        {
          current: 1,
          duration: 0.62,
          ease: "power2.out",
        },
        1.78,
      );

      // Scene 4 — Intelligence in Motion (2.45 – 3.3s):
      // Reveal Ali Mostafa identity, tagline, and controls only in the final transition
      tl.call(() => onAwakeningPhase?.("motion"), undefined, AWAKENING_PHASES.motion.start);
      tl.to(
        ch,
        {
          signalGlow: 0,
          duration: 0.55,
          ease: "power2.out",
        },
        2.45,
      );
      tl.set(ch, { completed: true }, AWAKENING_PHASES.motion.end);

      return () => {
        tl.kill();
      };
    }

    // Snap immediately to final resting state when skipped, completed, or reducedMotion
    snapAwakeningToRest(awakeningRef.current);
    signalsRevealRef.current = 1;

    // 2. Phase 1 Motion Lab Variation C ("Cinematic Orbit") formation timeline
    if (!variation.enableCinematicIntro || reducedMotion) {
      coreRevealRef.current = 1;
      drawProgressRefs.forEach((ref) => {
        ref.current = 1;
      });
      nodeRevealRefs.forEach((ref) => {
        ref.current = 1;
      });
      return;
    }

    coreRevealRef.current = 0;
    drawProgressRefs.forEach((ref) => {
      ref.current = 0;
    });
    nodeRevealRefs.forEach((ref) => {
      ref.current = 0;
    });

    const tl = gsap.timeline();

    tl.to(
      coreRevealRef,
      {
        current: 1,
        duration: 0.72,
        ease: "power3.out",
      },
      0.08,
    );

    drawProgressRefs.forEach((ref, index) => {
      tl.to(
        ref,
        {
          current: 1,
          duration: 1.05,
          ease: "power2.inOut",
        },
        0.28 + index * 0.11,
      );
    });

    nodeRevealRefs.forEach((ref, index) => {
      tl.to(
        ref,
        {
          current: 1,
          duration: 0.55,
          ease: "back.out(1.4)",
        },
        0.88 + index * 0.08,
      );
    });

    return () => {
      tl.kill();
    };
  }, [
    awakeningActive,
    onAwakeningComplete,
    onAwakeningPhase,
    variation.enableCinematicIntro,
    cinematicTrigger,
    reducedMotion,
    drawProgressRefs,
    nodeRevealRefs,
  ]);

  // Coordinated assembly breathing + zero-allocation DOM label projection
  useFrame((_, delta) => {
    const group = assemblyRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    if (!reducedMotion) {
      elapsedRef.current += dt;
    }

    const breath =
      !reducedMotion && variation.breathingAmplitude > 0
        ? 1 + Math.sin(elapsedRef.current * 0.65) * variation.breathingAmplitude
        : 1;
    group.scale.setScalar(metrics.orbitalScale * breath);
    group.updateWorldMatrix(true, false);
    camera.updateMatrixWorld();

    // Project 3D node positions to 2D screen coordinates for crisp DOM labels
    const halfW = size.width * 0.5;
    const halfH = size.height * 0.5;
    const isMobileTier = metrics.tier === "mobile";
    const nodeLabels = labelRefs.current.nodes;
    const positions = nodePositionsRef.current;

    for (let i = 0; i < positions.length; i++) {
      const el = nodeLabels[i];
      if (!el) {
        PROJ_VIS[i] = 0;
        continue;
      }

      const reveal = nodeRevealRefs[i].current;
      if (reveal < 0.15) {
        el.style.visibility = "hidden";
        PROJ_VIS[i] = 0;
        continue;
      }

      PROJ_VEC.copy(positions[i]).applyMatrix4(group.matrixWorld);
      PROJ_VEC.project(camera);

      if (Math.abs(PROJ_VEC.z) > 1) {
        el.style.visibility = "hidden";
        PROJ_VIS[i] = 0;
        continue;
      }

      PROJ_VIS[i] = 1;
      const sx = (PROJ_VEC.x + 1) * halfW;
      let sy = (-PROJ_VEC.y + 1) * halfH;
      if (isMobileTier) {
        const minY = 74;
        const maxY = Math.max(minY + 40, size.height - 84);
        if (sy < minY) sy = minY;
        else if (sy > maxY) sy = maxY;
      } else if (size.height < 520) {
        const minY = 64;
        const maxY = Math.max(minY + 40, size.height - 42);
        if (sy < minY) sy = minY;
        else if (sy > maxY) sy = maxY;
      }

      // Radiate labels outward from center, flipping inward near viewport edges to prevent clipping
      const edgeMargin = isMobileTier ? Math.min(126, size.width * 0.34) : 165;
      let isLeft = PROJ_VEC.x < -0.05;
      if (isLeft && sx < edgeMargin) {
        isLeft = false;
      } else if (!isLeft && sx > size.width - edgeMargin) {
        isLeft = true;
      }

      PROJ_SX[i] = sx;
      PROJ_SY[i] = sy;
      PROJ_LEFT[i] = isLeft ? 1 : 0;
    }

    // Zero-allocation vertical collision avoidance on narrow portrait screens
    if (isMobileTier) {
      const minGap = 46;
      const minY = 74;
      const maxY = Math.max(minY + 40, size.height - 84);
      const closeXLimit = size.width * 0.72;
      for (let pass = 0; pass < 3; pass++) {
        for (let a = 0; a < positions.length; a++) {
          if (!PROJ_VIS[a]) continue;
          for (let b = a + 1; b < positions.length; b++) {
            if (!PROJ_VIS[b]) continue;
            const sameSide = PROJ_LEFT[a] === PROJ_LEFT[b];
            const closeX = Math.abs(PROJ_SX[a] - PROJ_SX[b]) < closeXLimit;
            if (!sameSide && !closeX) continue;
            const dy = PROJ_SY[b] - PROJ_SY[a];
            if (Math.abs(dy) < minGap) {
              const push = (minGap - Math.abs(dy)) * 0.52;
              if (dy >= 0) {
                PROJ_SY[a] -= push;
                PROJ_SY[b] += push;
              } else {
                PROJ_SY[a] += push;
                PROJ_SY[b] -= push;
              }
              PROJ_SY[a] = Math.max(minY, Math.min(maxY, PROJ_SY[a]));
              PROJ_SY[b] = Math.max(minY, Math.min(maxY, PROJ_SY[b]));
            }
          }
        }
      }
    }

    for (let i = 0; i < positions.length; i++) {
      if (!PROJ_VIS[i]) continue;
      const el = nodeLabels[i];
      if (!el) continue;

      el.style.visibility = "visible";
      const isLeft = PROJ_LEFT[i] === 1;
      const anchor = el.firstElementChild as HTMLElement | null;
      const align = isLeft ? "left" : "right";
      if (anchor && anchor.dataset.align !== align) {
        anchor.dataset.align = align;
      }

      const xOffset = isLeft ? (isMobileTier ? -10 : -18) : (isMobileTier ? 10 : 18);
      const translateX = isLeft ? "-100%" : "0%";
      el.style.transform = `translate3d(${(PROJ_SX[i] + xOffset).toFixed(1)}px, ${PROJ_SY[i].toFixed(1)}px, 0) translate(${translateX}, -50%)`;
    }

    // Project central core tooltip anchor
    const coreEl = labelRefs.current.core;
    if (coreEl && (coreHovered || coreFocused)) {
      CORE_WORLD.set(0, -0.78, 0).applyMatrix4(group.matrixWorld);
      CORE_WORLD.project(camera);
      const cx = (CORE_WORLD.x + 1) * halfW;
      const cy = (-CORE_WORLD.y + 1) * halfH;
      coreEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
    }
  });

  const activeFocusId = selectedId ?? hoveredId;
  const hasNodeFocus = activeFocusId !== null;
  const hasCoreFocus = coreHovered || coreFocused;
  const hasFocus = hasNodeFocus || hasCoreFocus;

  return (
    <>
      <CameraRig
        metrics={metrics}
        variation={variation}
        selectedId={selectedId}
        coreFocused={coreFocused}
        resetCounter={resetCounter}
        cinematicTrigger={cinematicTrigger}
        reducedMotion={reducedMotion}
        awakeningActive={awakeningActive}
        awakeningRef={awakeningRef}
        nodePositionsRef={nodePositionsRef}
        pointerRef={pointerRef}
        assemblyRef={assemblyRef}
      />

      <group ref={assemblyRef}>
        <CentralCore
          rotationMultiplier={variation.coreRotationMultiplier}
          evolutionAmplitude={variation.coreEvolutionAmplitude}
          isDimmed={hasNodeFocus && !hasCoreFocus}
          coreHovered={coreHovered}
          coreFocused={coreFocused}
          showCanalixCore={showCanalixCore}
          pointerRef={pointerRef}
          reducedMotion={reducedMotion}
          isMobile={metrics.tier === "mobile"}
          revealProgressRef={coreRevealRef}
          awakeningRef={awakeningRef}
          onCoreHover={onCoreHover}
          onActivate={onCoreActivate ?? onReset}
        />

        {ORBITS.map((orbit, index) => {
          const destination = DESTINATION_BY_ID[orbit.destinationId];
          const isHovered = hoveredId === orbit.destinationId;
          const isSelected = selectedId === orbit.destinationId;
          const isHighlighted = isHovered || isSelected;
          const isDimmed = hasFocus && !isHighlighted;

          return (
            <group key={orbit.id}>
              <OrbitalPath
                config={orbit}
                tubularSegments={metrics.orbitTubularSegments}
                isHighlighted={isHighlighted}
                isDimmed={isDimmed}
                dimmedFactor={variation.dimmedOrbitFactor}
                showPulse={variation.enableSignals}
                nodeAngleRef={angleRefs[index]}
                drawProgressRef={drawProgressRefs[index]}
                reducedMotion={reducedMotion}
              />

              <OrbitalNode
                orbit={orbit}
                destination={destination}
                speedMultiplier={variation.speedMultiplier}
                hoverSlowdownFactor={variation.hoverSlowdownFactor}
                isHovered={isHovered}
                isSelected={isSelected}
                isDimmed={isDimmed}
                reducedMotion={reducedMotion}
                nodeAngleRef={angleRefs[index]}
                worldPositionTarget={nodePositionsRef.current[index]}
                revealProgressRef={nodeRevealRefs[index]}
                onHover={onHover}
                onSelect={onSelect}
              />
            </group>
          );
        })}

        <SignalStreams
          enabled={variation.enableSignals}
          reducedMotion={reducedMotion}
          nodePositionsRef={nodePositionsRef}
          dimmed={hasFocus}
          revealRef={signalsRevealRef}
          awakeningRef={awakeningRef}
        />
      </group>
    </>
  );
}
