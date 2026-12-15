"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ORBITAL_TOKENS, ORBITS, SIGNAL_LINKS } from "@/config/orbital";
import type { AwakeningChannels } from "@/lib/motion/system-awakening";
import { evaluateSignalArcPoint } from "@/lib/orbital-math";

interface SignalStreamsProps {
  enabled: boolean;
  reducedMotion: boolean;
  nodePositionsRef: React.MutableRefObject<THREE.Vector3[]>;
  dimmed: boolean;
  revealRef?: React.MutableRefObject<number>;
  awakeningRef?: React.MutableRefObject<AwakeningChannels>;
}

const ARC_SAMPLES = 28;

// Module-level scratch vectors to guarantee zero per-frame object allocations
const SCRATCH_CONTROL = new THREE.Vector3();
const SCRATCH_POINT = new THREE.Vector3();
const SCRATCH_ORIGIN = new THREE.Vector3(0, 0, 0);

export function SignalStreams({
  enabled,
  reducedMotion,
  nodePositionsRef,
  dimmed,
  revealRef,
  awakeningRef,
}: SignalStreamsProps) {
  const pulseMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const spokePulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const phaseRefs = useRef<number[]>(SIGNAL_LINKS.map((_, i) => i * 0.21));
  const visibilityRef = useRef(0);

  const lineObjects = useMemo(() => {
    return SIGNAL_LINKS.map(() => {
      const positions = new Float32Array(ARC_SAMPLES * 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );

      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color(ORBITAL_TOKENS.primary),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const line = new THREE.Line(geometry, material);
      line.frustumCulled = false;
      line.renderOrder = 2;

      return { line, geometry, material, positions };
    });
  }, []);

  const pulseGeometry = useMemo(
    () => new THREE.OctahedronGeometry(0.036, 0),
    [],
  );

  const pulseMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#C6DCFA"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const spokeLineObjects = useMemo(() => {
    return ORBITS.map(() => {
      const positions = new Float32Array(ARC_SAMPLES * 3);
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const material = new THREE.LineBasicMaterial({
        color: new THREE.Color("#91B6E8"),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const line = new THREE.Line(geometry, material);
      line.frustumCulled = false;
      line.visible = false;
      line.renderOrder = 3;
      return { line, geometry, material, positions };
    });
  }, []);

  const spokePulseMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#C6DCFA"),
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      lineObjects.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      spokeLineObjects.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      pulseGeometry.dispose();
      pulseMaterial.dispose();
      spokePulseMaterial.dispose();
    };
  }, [lineObjects, spokeLineObjects, pulseGeometry, pulseMaterial, spokePulseMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.0);

    const gate = revealRef ? revealRef.current : 1.0;
    const targetVisibility = enabled ? (dimmed ? 0.24 : 1.0) * gate : 0.0;
    visibilityRef.current +=
      (targetVisibility - visibilityRef.current) * lerpRate;

    const vis = visibilityRef.current;
    pulseMaterial.opacity = vis * 0.92;

    const positions = nodePositionsRef.current;

    // Outward radial energy signals from Canalix -> each of the 6 navigation nodes during awakening
    const awakening = awakeningRef?.current;
    const showSpokes = Boolean(awakening && !awakening.completed && !reducedMotion);
    for (let i = 0; i < spokeLineObjects.length; i++) {
      const spoke = spokeLineObjects[i];
      const packet = spokePulseRefs.current[i];
      const p = showSpokes && awakening ? awakening.spokeProgress[i] : 0;
      const target = positions[i];
      if (!showSpokes || !target || p <= 0.005 || p >= 0.995) {
        spoke.line.visible = false;
        spoke.material.opacity = 0;
        if (packet) packet.visible = false;
        continue;
      }

      // Gentle 3D curved trajectory from Canalix origin to node
      SCRATCH_CONTROL.copy(target).multiplyScalar(0.5);
      SCRATCH_CONTROL.z += (i % 2 === 0 ? 1 : -1) * 0.36;

      spoke.line.visible = true;
      const buf = spoke.positions;
      for (let s = 0; s < ARC_SAMPLES; s++) {
        const t = (s / (ARC_SAMPLES - 1)) * p;
        evaluateSignalArcPoint(SCRATCH_POINT, SCRATCH_ORIGIN, target, SCRATCH_CONTROL, t);
        const offset = s * 3;
        buf[offset] = SCRATCH_POINT.x;
        buf[offset + 1] = SCRATCH_POINT.y;
        buf[offset + 2] = SCRATCH_POINT.z;
      }
      const attr = spoke.geometry.getAttribute("position") as THREE.BufferAttribute;
      attr.needsUpdate = true;

      const fade = Math.sin(p * Math.PI);
      spoke.material.opacity = fade * 0.58;

      if (packet) {
        packet.visible = true;
        evaluateSignalArcPoint(packet.position, SCRATCH_ORIGIN, target, SCRATCH_CONTROL, p);
        packet.scale.setScalar(0.85 + fade * 0.85);
      }
    }

    if (vis < 0.01) {
      for (let i = 0; i < lineObjects.length; i++) {
        lineObjects[i].line.visible = false;
        const pulse = pulseMeshRefs.current[i];
        if (pulse) pulse.visible = false;
      }
      return;
    }

    const ambientPositions = nodePositionsRef.current;

    for (let i = 0; i < SIGNAL_LINKS.length; i++) {
      const [fromIdx, toIdx] = SIGNAL_LINKS[i];
      const start = ambientPositions[fromIdx];
      const end = ambientPositions[toIdx];
      if (!start || !end) continue;

      // Control point curves gracefully through the inner orbital cavity
      SCRATCH_CONTROL.copy(start).add(end).multiplyScalar(0.16);
      SCRATCH_CONTROL.z += (i % 2 === 0 ? 1 : -1) * 0.42;

      lineObjects[i].line.visible = true;
      const { geometry, material, positions: buf } = lineObjects[i];
      for (let s = 0; s < ARC_SAMPLES; s++) {
        const t = s / (ARC_SAMPLES - 1);
        evaluateSignalArcPoint(SCRATCH_POINT, start, end, SCRATCH_CONTROL, t);
        const offset = s * 3;
        buf[offset] = SCRATCH_POINT.x;
        buf[offset + 1] = SCRATCH_POINT.y;
        buf[offset + 2] = SCRATCH_POINT.z;
      }

      const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
      attr.needsUpdate = true;

      if (!reducedMotion) {
        phaseRefs.current[i] =
          (phaseRefs.current[i] + dt * (0.24 + (i % 3) * 0.045)) % 1;
      }

      const phase = phaseRefs.current[i];
      // Bell-shaped envelope so arcs breathe gently rather than flashing harshly
      const envelope = Math.sin(phase * Math.PI);
      material.opacity = vis * (0.06 + envelope * 0.2);

      const pulse = pulseMeshRefs.current[i];
      if (pulse) {
        pulse.visible = !reducedMotion && vis > 0.05;
        evaluateSignalArcPoint(
          pulse.position,
          start,
          end,
          SCRATCH_CONTROL,
          phase,
        );
        pulse.scale.setScalar(0.65 + envelope * 0.55);
      }
    }
  });

  return (
    <group>
      {lineObjects.map((item, idx) => (
        <primitive key={`signal-arc-${idx}`} object={item.line} />
      ))}

      {spokeLineObjects.map((item, idx) => (
        <primitive key={`awakening-spoke-${idx}`} object={item.line} />
      ))}

      {ORBITS.map((_, idx) => (
        <mesh
          key={`awakening-packet-${idx}`}
          ref={(el) => {
            spokePulseRefs.current[idx] = el;
          }}
          geometry={pulseGeometry}
          material={spokePulseMaterial}
          visible={false}
          renderOrder={5}
        />
      ))}

      {SIGNAL_LINKS.map((_, idx) => (
        <mesh
          key={`signal-pulse-${idx}`}
          ref={(el) => {
            pulseMeshRefs.current[idx] = el;
          }}
          geometry={pulseGeometry}
          material={pulseMaterial}
          visible={false}
          renderOrder={4}
        />
      ))}
    </group>
  );
}
