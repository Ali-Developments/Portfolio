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
import type { AwakeningChannels } from "@/lib/motion/system-awakening";
import type { ResponsiveSceneMetrics } from "@/lib/webgl";

interface CameraRigProps {
  metrics: ResponsiveSceneMetrics;
  variation: MotionVariationConfig;
  selectedId: DestinationId | null;
  coreFocused?: boolean;
  resetCounter: number;
  cinematicTrigger: number;
  reducedMotion: boolean;
  awakeningActive?: boolean;
  awakeningRef?: React.MutableRefObject<AwakeningChannels>;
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
  coreFocused = false,
  resetCounter,
  cinematicTrigger,
  reducedMotion,
  awakeningActive = false,
  awakeningRef,
  nodePositionsRef,
  pointerRef,
  assemblyRef,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isTransitioningRef = useRef(false);
  const lastIntro = useRef(0);

  // Keep camera FOV synchronized on viewport resize
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = metrics.fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, metrics.fov]);

  // One owner for arrival, focus and reset. Only explicit triggers start a sweep.
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    // System Awakening owns the camera cleanly from close-up to resting position
    if (awakeningActive && !selectedId && !coreFocused && !reducedMotion) {
      isTransitioningRef.current = true;
      controls.enabled = false;
      controls.target.set(0, 0, 0);
      const closeZ = metrics.tier === "mobile" ? 3.15 : 2.35;
      camera.position.set(0, 0.05, closeZ);
      camera.lookAt(0, 0, 0);
      return () => {
        isTransitioningRef.current = false;
        controls.enabled = true;
      };
    }

    const arrival = variation.enableCinematicIntro && !selectedId && !coreFocused &&
      !reducedMotion && lastIntro.current !== cinematicTrigger;
    lastIntro.current = cinematicTrigger;
    FOCUS_CAM_POS.set(...metrics.cameraPosition);
    FOCUS_TARGET.set(0, 0, 0);

    if (arrival) {
      camera.position.copy(FOCUS_CAM_POS);
      camera.position.x += 2.1;
      camera.position.y += 2.35;
      camera.position.z += 3.2;
      controls.target.set(0, 0, 0);
    } else if (coreFocused) {
      FOCUS_CAM_POS.set(0, 0.12, Math.max(3.55, metrics.cameraPosition[2] * 0.34));
      FOCUS_TARGET.set(0, 0, 0);
    } else if (selectedId) {
      const orbitIdx = ORBITS.findIndex((o) => o.destinationId === selectedId);
      const nodePos = nodePositionsRef.current[orbitIdx];
      if (!nodePos) return;

      FOCUS_NODE_POS.copy(nodePos).multiplyScalar(metrics.orbitalScale);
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
    }

    // Flush residual drag damping before GSAP takes ownership.
    controls.enableDamping = false;
    controls.update();
    controls.enableDamping = !reducedMotion;

    if (reducedMotion) {
      camera.position.copy(FOCUS_CAM_POS);
      controls.target.copy(FOCUS_TARGET);
      controls.update();
      return;
    }

    isTransitioningRef.current = true;
    controls.enabled = false;
    const release = () => {
      isTransitioningRef.current = false;
      controls.enabled = true;
    };
    const duration = arrival ? 2.15 : (selectedId || coreFocused)
      ? variation.cameraFocusDuration
      : variation.cameraResetDuration;
    const tl = gsap.timeline({
      defaults: { duration, ease: arrival ? "expo.out" : variation.cameraEase },
      onUpdate: () => camera.lookAt(controls.target),
      onComplete: release,
    });
    const { x, y, z } = FOCUS_CAM_POS;
    tl.to(camera.position, { x, y, z }, 0).to(controls.target, {
      x: FOCUS_TARGET.x,
      y: FOCUS_TARGET.y,
      z: FOCUS_TARGET.z,
    }, 0);

    return () => {
      tl.kill();
      release();
    };
  }, [
    cinematicTrigger,
    variation.enableCinematicIntro,
    metrics.orbitalScale,
    selectedId,
    coreFocused,
    resetCounter,
    metrics.cameraPosition,
    metrics.focusScreenOffsetX,
    metrics.focusScreenOffsetY,
    variation.cameraFocusDistance,
    variation.cameraFocusDuration,
    variation.cameraResetDuration,
    variation.cameraEase,
    reducedMotion,
    awakeningActive,
    metrics.tier,
    camera,
    nodePositionsRef,
  ]);

  // Subtle responsive pointer tilt on the orbital assembly (never competes with OrbitControls)
  useFrame((_, delta) => {
    const group = assemblyRef.current;
    if (!group) return;

    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 4.2);

    if (awakeningActive && awakeningRef && !reducedMotion && !selectedId && !coreFocused) {
      const t = awakeningRef.current.cameraPullback;
      const closeZ = metrics.tier === "mobile" ? 3.15 : 2.35;
      const [restX, restY, restZ] = metrics.cameraPosition;
      // Subtle close-up push during Scene 1-2, then smooth pullback into resting homepage camera
      const z = THREE.MathUtils.lerp(closeZ, restZ, t);
      const y = THREE.MathUtils.lerp(0.05, restY, t);
      const x = THREE.MathUtils.lerp(0, restX, t);
      camera.position.set(x, y, z);
      camera.lookAt(0, 0, 0);
      group.rotation.set(0, 0, 0);
      group.position.set(0, 0, 0);
      return;
    }

    if (reducedMotion || selectedId !== null || coreFocused || isTransitioningRef.current) {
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
  }, -0.75);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={false}
      enableDamping={!reducedMotion}
      dampingFactor={0.055}
      rotateSpeed={0.55}
      zoomSpeed={0.6}
      minDistance={3.4}
      maxDistance={Math.max(15.5, metrics.cameraPosition[2] + 0.1)}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.86}
    />
  );
}
