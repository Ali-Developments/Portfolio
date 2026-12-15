"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ORBITAL_TOKENS, SIGNAL_LINKS } from "@/config/orbital";
import { evaluateSignalArcPoint } from "@/lib/orbital-math";

interface SignalStreamsProps {
  enabled: boolean;
  reducedMotion: boolean;
  nodePositionsRef: React.MutableRefObject<THREE.Vector3[]>;
  dimmed: boolean;
  revealRef?: React.MutableRefObject<number>;
}

const ARC_SAMPLES = 28;

// Module-level scratch vectors to guarantee zero per-frame object allocations
const SCRATCH_CONTROL = new THREE.Vector3();
const SCRATCH_POINT = new THREE.Vector3();

export function SignalStreams({
  enabled,
  reducedMotion,
  nodePositionsRef,
  dimmed,
  revealRef,
}: SignalStreamsProps) {
  const pulseMeshRefs = useRef<(THREE.Mesh | null)[]>([]);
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

  useEffect(() => {
    return () => {
      lineObjects.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.dispose();
      });
      pulseGeometry.dispose();
      pulseMaterial.dispose();
    };
  }, [lineObjects, pulseGeometry, pulseMaterial]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 5.0);

    const gate = revealRef ? revealRef.current : 1.0;
    const targetVisibility = enabled ? (dimmed ? 0.24 : 1.0) * gate : 0.0;
    visibilityRef.current +=
      (targetVisibility - visibilityRef.current) * lerpRate;

    const vis = visibilityRef.current;
    pulseMaterial.opacity = vis * 0.92;

    if (vis < 0.01) {
      for (let i = 0; i < lineObjects.length; i++) {
        lineObjects[i].line.visible = false;
        const pulse = pulseMeshRefs.current[i];
        if (pulse) pulse.visible = false;
      }
      return;
    }

    const positions = nodePositionsRef.current;

    for (let i = 0; i < SIGNAL_LINKS.length; i++) {
      const [fromIdx, toIdx] = SIGNAL_LINKS[i];
      const start = positions[fromIdx];
      const end = positions[toIdx];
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
