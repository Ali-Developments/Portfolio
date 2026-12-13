"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { CENTRAL_CORE_RINGS, ORBITAL_TOKENS } from "@/config/orbital";
import { createEllipticalTubeGeometry } from "@/lib/orbital-math";

interface CentralCoreProps {
  rotationMultiplier: number;
  evolutionAmplitude: number;
  isDimmed: boolean;
  coreHovered: boolean;
  reducedMotion: boolean;
  revealProgressRef: React.MutableRefObject<number>;
  onCoreHover: (hovered: boolean) => void;
  onReset: () => void;
}

const CORE_HAZE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORE_HAZE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float glow = exp(-d * d * 3.4) * smoothstep(1.0, 0.55, d);
    gl_FragColor = vec4(uColor, glow * uOpacity);
  }
`;

export function CentralCore({
  rotationMultiplier,
  evolutionAmplitude,
  isDimmed,
  coreHovered,
  reducedMotion,
  revealProgressRef,
  onCoreHover,
  onReset,
}: CentralCoreProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const seedRef = useRef<THREE.Mesh | null>(null);
  const hazeRef = useRef<THREE.Mesh | null>(null);
  const elapsedRef = useRef(0);
  const coreScaleRef = useRef(1);

  const ringAssets = useMemo(() => {
    return CENTRAL_CORE_RINGS.map((ring, idx) => {
      const geometry = createEllipticalTubeGeometry(
        {
          radius: ring.radius,
          eccentricity: ring.eccentricity,
          inclination: ring.tiltX,
          precession: ring.tiltY,
          rotation: ring.tiltZ,
        },
        idx === 0 ? 0.0082 : 0.0062,
        96,
        6,
      );
      const material = new THREE.MeshBasicMaterial({
        color: new THREE.Color(ring.color),
        transparent: true,
        opacity: ring.opacity,
        depthWrite: false,
      });
      return { ring, geometry, material };
    });
  }, []);

  const seedGeometry = useMemo(() => new THREE.OctahedronGeometry(0.06, 0), []);
  const seedWireGeometry = useMemo(
    () => new THREE.IcosahedronGeometry(0.155, 0),
    [],
  );
  const hitGeometry = useMemo(() => new THREE.SphereGeometry(0.76, 16, 16), []);
  const hazeGeometry = useMemo(() => new THREE.PlaneGeometry(1.85, 1.85), []);

  const seedMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(ORBITAL_TOKENS.nodeCore),
        transparent: true,
        opacity: 0.94,
      }),
    [],
  );

  const seedWireMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(ORBITAL_TOKENS.primary),
        wireframe: true,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      }),
    [],
  );

  const hitMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        visible: false, // Keep raycasting without submitting a transparent draw.
      }),
    [],
  );

  const hazeMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CORE_HAZE_VERTEX,
        fragmentShader: CORE_HAZE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(ORBITAL_TOKENS.primary) },
          uOpacity: { value: 0.26 },
        },
      }),
    [],
  );

  useEffect(() => {
    return () => {
      ringAssets.forEach((a) => {
        a.geometry.dispose();
        a.material.dispose();
      });
      seedGeometry.dispose();
      seedWireGeometry.dispose();
      hitGeometry.dispose();
      hazeGeometry.dispose();
      seedMaterial.dispose();
      seedWireMaterial.dispose();
      hitMaterial.dispose();
      hazeMaterial.dispose();
    };
  }, [
    ringAssets,
    seedGeometry,
    seedWireGeometry,
    hitGeometry,
    hazeGeometry,
    seedMaterial,
    seedWireMaterial,
    hitMaterial,
    hazeMaterial,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);

    if (!reducedMotion) {
      elapsedRef.current += dt;
    }

    const reveal = revealProgressRef.current;
    if (rootRef.current) {
      const hoverBoost = coreHovered ? 1.06 : 1.0;
      const targetScale = Math.max(reveal * hoverBoost, 0.0001);
      coreScaleRef.current += (targetScale - coreScaleRef.current) * lerpRate;
      rootRef.current.scale.setScalar(Math.max(coreScaleRef.current, 0.0001));
    }

    for (let index = 0; index < ringAssets.length; index++) {
      const asset = ringAssets[index];
      const mesh = ringRefs.current[index];
      if (!mesh) continue;

      if (!reducedMotion) {
        mesh.rotation.x += asset.ring.speedX * rotationMultiplier * dt;
        mesh.rotation.y += asset.ring.speedY * rotationMultiplier * dt;

        if (evolutionAmplitude > 0) {
          const wave =
            1 +
            Math.sin(elapsedRef.current * (0.9 + index * 0.28) + index * 1.3) *
              evolutionAmplitude;
          mesh.scale.setScalar(wave);
        } else {
          mesh.scale.setScalar(1);
        }
      }

      const targetOpacity = coreHovered
        ? Math.min(asset.ring.opacity * 1.55, 0.92)
        : isDimmed
          ? asset.ring.opacity * 0.42
          : asset.ring.opacity;
      asset.material.opacity +=
        (targetOpacity - asset.material.opacity) * lerpRate;
    }

    if (seedRef.current && !reducedMotion) {
      seedRef.current.rotation.y += dt * 0.55 * rotationMultiplier;
      seedRef.current.rotation.z -= dt * 0.32 * rotationMultiplier;
    }

    if (hazeRef.current) {
      hazeRef.current.quaternion.copy(state.camera.quaternion);
    }

    const targetHaze = coreHovered ? 0.42 : isDimmed ? 0.14 : 0.26;
    hazeMaterial.uniforms.uOpacity.value +=
      (targetHaze - hazeMaterial.uniforms.uOpacity.value) * lerpRate;
  });

  const handleOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = "pointer";
    onCoreHover(true);
  };

  const handleOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = "auto";
    onCoreHover(false);
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onReset();
  };

  return (
    <group ref={rootRef}>
      <mesh
        geometry={hitGeometry}
        material={hitMaterial}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      />

      <mesh
        ref={hazeRef}
        geometry={hazeGeometry}
        material={hazeMaterial}
        renderOrder={0}
      />

      {ringAssets.map((asset, index) => (
        <mesh
          key={`core-ring-${index}`}
          ref={(el) => {
            ringRefs.current[index] = el;
          }}
          geometry={asset.geometry}
          material={asset.material}
          renderOrder={2}
        />
      ))}

      <mesh
        ref={seedRef}
        geometry={seedGeometry}
        material={seedMaterial}
        renderOrder={4}
      />

      <mesh
        geometry={seedWireGeometry}
        material={seedWireMaterial}
        renderOrder={3}
      />
    </group>
  );
}
