"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import * as THREE from "three";
import type { DestinationId } from "@/config/destinations";
import type { MotionVariationConfig } from "@/config/motion";
import { ORBITS } from "@/config/orbital";
import type { ResponsiveSceneMetrics } from "@/lib/webgl";

interface CameraRigProps {
  metrics: ResponsiveSceneMetrics;
  variation: MotionVariationConfig;
  selectedId: DestinationId | null;
  resetCounter: number;
  cinematicTrigger: number;
  reducedMotion: boolean;
  nodePositionsRef: React.MutableRefObject<THREE.Vector3[]>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  assemblyRef: React.MutableRefObject<THREE.Group | null>;
}

// Reusable scratch vectors (zero allocations inside useFrame or transitions)
const FOCUS_NODE_POS = new THREE.Vector3();
const FOCUS_DIR = new THREE.Vector3();
const FOCUS_CAM_POS = new THREE.Vector3();
const FOCUS_TARGET = new THREE.Vector3();
const PARALLAX_OFFSET = new THREE.Vector3();

export function CameraRig({
  metrics,
  variation,
  selectedId,
  resetCounter,
  cinematicTrigger,
  reducedMotion,
  nodePositionsRef,
  pointerRef,
  assemblyRef,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isTransitioningRef = useRef(false);
  const activeTweenRef = useRef<gsap.core.Timeline | null>(null);

  const killActiveTween = () => {
    if (activeTweenRef.current) {
      activeTweenRef.current.kill();
      activeTweenRef.current = null;
    }
  };

  // Keep camera FOV synchronized on viewport resize
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = metrics.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, metrics.fov]);

  // Cinematic Variation C arrival camera choreography
  useEffect(() => {
    if (!variation.enableCinematicIntro || selectedId !== null) {
      return;
    }
    const controls = controlsRef.current;
    if (!controls) return;

    killActiveTween();

    const [hx, hy, hz] = metrics.cameraPosition;
    if (reducedMotion) {
      camera.position.set(hx, hy, hz);
      controls.target.set(0, 0, 0);
      controls.update();
      return;
    }

    isTransitioningRef.current = true;
    controls.enabled = false;
    camera.position.set(hx + 2.1, hy + 2.35, hz + 3.2);
    controls.target.set(0, 0, 0);
    controls.update();

    const tl = gsap.timeline({
      onUpdate: () => {
        controls.update();
      },
      onComplete: () => {
        isTransitioningRef.current = false;
        controls.enabled = true;
        activeTweenRef.current = null;
      },
    });

    tl.to(camera.position, {
      x: hx,
      y: hy,
      z: hz,
      duration: 2.15,
      ease: "expo.out",
    });

    activeTweenRef.current = tl;
    return () => killActiveTween();
  }, [
    cinematicTrigger,
    variation.enableCinematicIntro,
    metrics.cameraPosition,
    reducedMotion,
    camera,
    selectedId,
  ]);

  // Focus transition toward selected destination or smooth return to canonical framing
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    killActiveTween();

    const [hx, hy, hz] = metrics.cameraPosition;
    const duration = reducedMotion
      ? 0.01
      : selectedId
        ? variation.cameraFocusDuration
        : variation.cameraResetDuration;

    if (selectedId) {
      const orbitIdx = ORBITS.findIndex((o) => o.destinationId === selectedId);
      const nodePos = nodePositionsRef.current[orbitIdx];
      if (!nodePos) return;

      FOCUS_NODE_POS.copy(nodePos);
      // Compute an outward-and-front viewing direction so the node stays luminous and unobstructed
      FOCUS_DIR.copy(FOCUS_NODE_POS);
      if (FOCUS_DIR.lengthSq() < 0.01) {
        FOCUS_DIR.set(0, 0, 1);
      } else {
        FOCUS_DIR.normalize();
      }

      const dist = variation.cameraFocusDistance;
      FOCUS_CAM_POS.set(
        FOCUS_NODE_POS.x + FOCUS_DIR.x * dist * 0.55 + metrics.focusScreenOffsetX,
        FOCUS_NODE_POS.y + FOCUS_DIR.y * dist * 0.35 + metrics.focusScreenOffsetY + 0.18,
        FOCUS_NODE_POS.z + dist * 0.92 + 1.35,
      );

      FOCUS_TARGET.set(
        FOCUS_NODE_POS.x * 0.72 + metrics.focusScreenOffsetX * 0.85,
        FOCUS_NODE_POS.y * 0.72 + metrics.focusScreenOffsetY * 0.65,
        FOCUS_NODE_POS.z * 0.65,
      );

      isTransitioningRef.current = true;
      controls.enabled = false;

      const tl = gsap.timeline({
        onUpdate: () => controls.update(),
        onComplete: () => {
          isTransitioningRef.current = false;
          controls.enabled = true;
          activeTweenRef.current = null;
        },
      });

      tl.to(
        camera.position,
        {
          x: FOCUS_CAM_POS.x,
          y: FOCUS_CAM_POS.y,
          z: FOCUS_CAM_POS.z,
          duration,
          ease: variation.cameraEase,
        },
        0,
      ).to(
        controls.target,
        {
          x: FOCUS_TARGET.x,
          y: FOCUS_TARGET.y,
          z: FOCUS_TARGET.z,
          duration,
          ease: variation.cameraEase,
        },
        0,
      );

      activeTweenRef.current = tl;
    } else {
      isTransitioningRef.current = true;
      controls.enabled = false;

      const tl = gsap.timeline({
        onUpdate: () => controls.update(),
        onComplete: () => {
          isTransitioningRef.current = false;
          controls.enabled = true;
          activeTweenRef.current = null;
        },
      });

      tl.to(
        camera.position,
        {
          x: hx,
          y: hy,
          z: hz,
          duration,
          ease: variation.cameraEase,
        },
        0,
      ).to(
        controls.target,
        {
          x: 0,
          y: 0,
          z: 0,
          duration,
          ease: variation.cameraEase,
        },
        0,
      );

      activeTweenRef.current = tl;
    }

    return () => killActiveTween();
  }, [
    selectedId,
    resetCounter,
    metrics.cameraPosition,
    metrics.focusScreenOffsetX,
    metrics.focusScreenOffsetY,
    variation.cameraFocusDistance,
    variation.cameraFocusDuration,
    variation.cameraResetDuration,
    variation.cameraEase,
    reducedMotion,
    camera,
    nodePositionsRef,
  ]);

  // Subtle responsive pointer tilt on the orbital assembly (never competes with OrbitControls)
  useFrame((_, delta) => {
    const group = assemblyRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.2);

    if (reducedMotion || selectedId !== null || isTransitioningRef.current) {
      group.rotation.x += (0 - group.rotation.x) * lerpRate;
      group.rotation.y += (0 - group.rotation.y) * lerpRate;
      PARALLAX_OFFSET.set(0, 0, 0);
      group.position.lerp(PARALLAX_OFFSET, lerpRate);
      return;
    }

    const targetRotY = pointerRef.current.x * variation.pointerTiltStrength;
    const targetRotX = -pointerRef.current.y * variation.pointerTiltStrength;

    group.rotation.y += (targetRotY - group.rotation.y) * lerpRate;
    group.rotation.x += (targetRotX - group.rotation.x) * lerpRate;

    PARALLAX_OFFSET.set(
      pointerRef.current.x * variation.parallaxStrength * 0.22,
      pointerRef.current.y * variation.parallaxStrength * 0.16,
      0,
    );
    group.position.lerp(PARALLAX_OFFSET, lerpRate);
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping
      dampingFactor={0.055}
      rotateSpeed={0.55}
      zoomSpeed={0.6}
      minDistance={3.4}
      maxDistance={15.5}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.86}
    />
  );
}
