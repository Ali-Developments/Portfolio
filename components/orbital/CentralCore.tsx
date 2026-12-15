"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { CENTRAL_CORE_RINGS, ORBITAL_TOKENS } from "@/config/orbital";
import type { AwakeningChannels } from "@/lib/motion/system-awakening";
import { createEllipticalTubeGeometry } from "@/lib/orbital-math";

interface CentralCoreProps {
  rotationMultiplier: number;
  evolutionAmplitude: number;
  isDimmed: boolean;
  coreHovered: boolean;
  coreFocused?: boolean;
  showCanalixCore?: boolean;
  pointerRef?: React.MutableRefObject<{ x: number; y: number }>;
  reducedMotion: boolean;
  isMobile?: boolean;
  revealProgressRef: React.MutableRefObject<number>;
  awakeningRef?: React.MutableRefObject<AwakeningChannels>;
  onCoreHover: (hovered: boolean) => void;
  onActivate: () => void;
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

const PULSE_WAVE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHighlight;
  uniform float uRadius;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    float d = length(vUv - vec2(0.5)) * 2.0;
    float dist = abs(d - uRadius);
    // Razor-thin luminous Ice Blue wavefront + delicate trailing shimmer
    float hairline = exp(-pow(dist / 0.011, 2.0));
    float halo = exp(-pow(dist / 0.042, 2.0)) * 0.42;
    float trail = smoothstep(uRadius - 0.14, uRadius, d) * smoothstep(uRadius + 0.008, uRadius, d) * 0.22;
    float edgeFade = smoothstep(1.0, 0.86, d);
    float alpha = (hairline + halo + trail) * uOpacity * edgeFade;
    vec3 col = mix(uColor, uHighlight, clamp(hairline * 0.85, 0.0, 1.0));
    gl_FragColor = vec4(col, alpha);
  }
`;

export function CentralCore({
  rotationMultiplier,
  evolutionAmplitude,
  isDimmed,
  coreHovered,
  coreFocused = false,
  showCanalixCore = false,
  pointerRef,
  reducedMotion,
  isMobile = false,
  revealProgressRef,
  awakeningRef,
  onCoreHover,
  onActivate,
}: CentralCoreProps) {
  const rootRef = useRef<THREE.Group | null>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const seedRef = useRef<THREE.Mesh | null>(null);
  const canalixGroupRef = useRef<THREE.Group | null>(null);
  const canalixEyesRef = useRef<THREE.Group | null>(null);
  const canalixAmbientRef = useRef<THREE.AmbientLight | null>(null);
  const canalixKeyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const canalixRimLightRef = useRef<THREE.DirectionalLight | null>(null);
  const pulseRingRef = useRef<THREE.Mesh | null>(null);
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
  const canalixShellGeometry = useMemo(
    () => new THREE.SphereGeometry(0.195, 28, 22),
    [],
  );
  const canalixVisorGeometry = useMemo(
    () => new THREE.SphereGeometry(0.15, 22, 16),
    [],
  );
  const canalixEyeGeometry = useMemo(
    () => new THREE.SphereGeometry(0.023, 12, 12),
    [],
  );
  const canalixCrownGeometry = useMemo(
    () => new THREE.OctahedronGeometry(0.032, 0),
    [],
  );
  const hitGeometry = useMemo(() => new THREE.SphereGeometry(0.76, 16, 16), []);
  const hazeGeometry = useMemo(() => new THREE.PlaneGeometry(1.85, 1.85), []);
  const pulseRingGeometry = useMemo(() => new THREE.PlaneGeometry(7.2, 7.2), []);

  const seedMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(ORBITAL_TOKENS.nodeCore),
        transparent: true,
        opacity: 0.94,
      }),
    [],
  );

  const canalixShellMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#DCE3EE"),
        emissive: new THREE.Color("#242838"),
        emissiveIntensity: 0.28,
        roughness: 0.28,
        metalness: 0.08,
      }),
    [],
  );

  const canalixVisorMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#0D111A"),
      }),
    [],
  );

  const canalixEyeMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#F0F3F8"),
        transparent: true,
        opacity: 1,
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

  const pulseRingMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: CORE_HAZE_VERTEX,
        fragmentShader: PULSE_WAVE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color("#91B6E8") },
          uHighlight: { value: new THREE.Color("#C6DCFA") },
          uRadius: { value: 0.08 },
          uOpacity: { value: 0 },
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
      canalixShellGeometry.dispose();
      canalixVisorGeometry.dispose();
      canalixEyeGeometry.dispose();
      canalixCrownGeometry.dispose();
      hitGeometry.dispose();
      hazeGeometry.dispose();
      pulseRingGeometry.dispose();
      seedMaterial.dispose();
      canalixShellMaterial.dispose();
      canalixVisorMaterial.dispose();
      canalixEyeMaterial.dispose();
      seedWireMaterial.dispose();
      hitMaterial.dispose();
      hazeMaterial.dispose();
      pulseRingMaterial.dispose();
    };
  }, [
    ringAssets,
    seedGeometry,
    seedWireGeometry,
    canalixShellGeometry,
    canalixVisorGeometry,
    canalixEyeGeometry,
    canalixCrownGeometry,
    hitGeometry,
    hazeGeometry,
    pulseRingGeometry,
    seedMaterial,
    canalixShellMaterial,
    canalixVisorMaterial,
    canalixEyeMaterial,
    seedWireMaterial,
    hitMaterial,
    hazeMaterial,
    pulseRingMaterial,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);

    if (!reducedMotion) {
      elapsedRef.current += dt;
    }

    const isCoreActive = coreHovered || coreFocused;
    const awakening = awakeningRef?.current;
    const isAwakening = Boolean(awakening && !awakening.completed);
    const reveal = isAwakening ? 1 : revealProgressRef.current;
    if (rootRef.current) {
      const hoverBoost = coreFocused ? 1.12 : coreHovered ? 1.07 : 1.0;
      const targetScale = Math.max(reveal * hoverBoost, 0.0001);
      coreScaleRef.current += (targetScale - coreScaleRef.current) * lerpRate;
      rootRef.current.scale.setScalar(Math.max(coreScaleRef.current, 0.0001));
    }

    // Thin luminous Ice Blue radial wave during System Awakening Scene 1-3
    if (pulseRingRef.current) {
      const pOpacity = isAwakening && awakening ? awakening.pulseOpacity : 0;
      if (pOpacity > 0.004 && awakening) {
        pulseRingRef.current.visible = true;
        pulseRingRef.current.quaternion.copy(state.camera.quaternion);
        pulseRingMaterial.uniforms.uRadius.value = awakening.pulseRadius;
        pulseRingMaterial.uniforms.uOpacity.value = pOpacity;
      } else {
        pulseRingRef.current.visible = false;
        pulseRingMaterial.uniforms.uOpacity.value = 0;
      }
    }

    for (let index = 0; index < ringAssets.length; index++) {
      const asset = ringAssets[index];
      const mesh = ringRefs.current[index];
      if (!mesh) continue;

      if (!reducedMotion) {
        const activeSpeedBoost = isCoreActive ? 1.35 : 1.0;
        mesh.rotation.x += asset.ring.speedX * rotationMultiplier * activeSpeedBoost * dt;
        mesh.rotation.y += asset.ring.speedY * rotationMultiplier * activeSpeedBoost * dt;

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

      const ringGate = isAwakening && awakening ? awakening.lightReveal : 1;
      const targetOpacity =
        (isCoreActive
          ? Math.min(asset.ring.opacity * 1.7, 0.96)
          : isDimmed
            ? asset.ring.opacity * 0.42
            : asset.ring.opacity) * ringGate;
      asset.material.opacity +=
        (targetOpacity - asset.material.opacity) * lerpRate;
    }

    if (seedRef.current && !reducedMotion) {
      seedRef.current.rotation.y += dt * 0.55 * rotationMultiplier;
      seedRef.current.rotation.z -= dt * 0.32 * rotationMultiplier;
    }

    if (showCanalixCore && canalixGroupRef.current) {
      const mobileProminence = isMobile ? 1.18 : 1;
      const bodyScale = (isAwakening && awakening ? awakening.coreScale : 1) * mobileProminence;
      canalixGroupRef.current.scale.setScalar(bodyScale);

      const targetY = reducedMotion
        ? 0
        : Math.sin(elapsedRef.current * 1.45) * 0.028 + (isCoreActive ? 0.024 : 0);
      canalixGroupRef.current.position.y +=
        (targetY - canalixGroupRef.current.position.y) * lerpRate;

      const px = isAwakening ? 0 : (pointerRef?.current.x ?? 0);
      const py = isAwakening ? 0 : (pointerRef?.current.y ?? 0);
      const targetRotY = reducedMotion ? 0 : px * 0.38;
      const targetRotX = reducedMotion ? 0 : -py * 0.24;
      canalixGroupRef.current.rotation.y +=
        (targetRotY - canalixGroupRef.current.rotation.y) * lerpRate;
      canalixGroupRef.current.rotation.x +=
        (targetRotX - canalixGroupRef.current.rotation.x) * lerpRate;

      const lr = isAwakening && awakening ? awakening.lightReveal : 1;
      const glintBoost = isAwakening && awakening ? awakening.shellGlint * 0.44 : 0;
      const targetEmissive =
        (isCoreActive ? 0.5 : isDimmed ? 0.16 : 0.28) * lr + glintBoost;
      canalixShellMaterial.emissiveIntensity +=
        (targetEmissive - canalixShellMaterial.emissiveIntensity) *
        (isAwakening ? 1 : lerpRate);

      // Reveal Canalix's silver shell through directional lighting rather than tiny-to-large scaling
      if (canalixAmbientRef.current) {
        canalixAmbientRef.current.intensity = isAwakening ? 0.02 + lr * 0.93 : 0.95;
      }
      if (canalixKeyLightRef.current) {
        canalixKeyLightRef.current.intensity = isAwakening ? lr * 1.35 : 1.35;
        if (isAwakening && awakening) {
          canalixKeyLightRef.current.position.set(
            -1.6 + lr * 3.0,
            1.4 + lr * 0.8,
            2.4,
          );
        } else {
          canalixKeyLightRef.current.position.set(1.4, 2.2, 2.6);
        }
      }
      if (canalixRimLightRef.current) {
        if (isAwakening && awakening) {
          canalixRimLightRef.current.position.set(
            -2.0 + awakening.shellGlint * 4.0,
            -0.8 + awakening.shellGlint * 1.9,
            2.0,
          );
          canalixRimLightRef.current.intensity = lr * 0.55 + awakening.shellGlint * 1.35;
        } else {
          canalixRimLightRef.current.position.set(-1.8, -1.2, 1.4);
          canalixRimLightRef.current.intensity = 0.55;
        }
      }

      // Expressive eyes: ignite & open during Scene 2 awakening, then gentle periodic blink
      canalixEyeMaterial.opacity = isAwakening && awakening ? awakening.eyeGlow : 1;
      if (canalixEyesRef.current) {
        if (isAwakening && awakening) {
          canalixEyesRef.current.scale.y = Math.max(0.02, awakening.eyeOpen);
        } else {
          const blinkCycle = elapsedRef.current % 4.8;
          const blinkScale =
            !reducedMotion && blinkCycle > 4.64 ? 0.14 : isCoreActive ? 1.12 : 1.0;
          canalixEyesRef.current.scale.y +=
            (blinkScale - canalixEyesRef.current.scale.y) *
            (reducedMotion ? 1 : 1 - Math.exp(-dt * 24));
        }
      }
    }

    const targetWireOpacity = isCoreActive ? 0.54 : isDimmed ? 0.16 : 0.28;
    seedWireMaterial.opacity +=
      (targetWireOpacity - seedWireMaterial.opacity) * lerpRate;

    if (hazeRef.current) {
      hazeRef.current.quaternion.copy(state.camera.quaternion);
    }

    const baseHaze = coreFocused ? 0.58 : coreHovered ? 0.48 : isDimmed ? 0.14 : 0.26;
    const targetHaze =
      isAwakening && awakening
        ? Math.max(awakening.signalGlow * 0.52, awakening.lightReveal * baseHaze)
        : baseHaze;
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
    onActivate();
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

      <mesh
        ref={pulseRingRef}
        geometry={pulseRingGeometry}
        material={pulseRingMaterial}
        visible={false}
        renderOrder={1}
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

      {showCanalixCore ? (
        <group ref={canalixGroupRef}>
          <ambientLight ref={canalixAmbientRef} intensity={0.95} color="#E2E9F5" />
          <directionalLight
            ref={canalixKeyLightRef}
            position={[1.4, 2.2, 2.6]}
            intensity={1.35}
            color="#FFFFFF"
          />
          <directionalLight
            ref={canalixRimLightRef}
            position={[-1.8, -1.2, 1.4]}
            intensity={0.55}
            color="#91B6E8"
          />

          {/* Crown orbital diamond */}
          <mesh
            geometry={canalixCrownGeometry}
            material={canalixEyeMaterial}
            position={[0, 0.245, 0]}
            renderOrder={4}
          />

          {/* Sculpted 3D pearl-lavender Canalix capsule body */}
          <mesh
            geometry={canalixShellGeometry}
            material={canalixShellMaterial}
            scale={[1.08, 0.92, 0.88]}
            renderOrder={3}
          />

          {/* Recessed dark obsidian digital visor */}
          <mesh
            geometry={canalixVisorGeometry}
            material={canalixVisorMaterial}
            position={[0, 0.004, 0.132]}
            scale={[0.98, 0.64, 0.36]}
            renderOrder={4}
          />

          {/* Expressive luminous eyes */}
          <group ref={canalixEyesRef} position={[0, 0.008, 0.192]}>
            <mesh
              geometry={canalixEyeGeometry}
              material={canalixEyeMaterial}
              position={[-0.056, 0, 0]}
              scale={[0.92, 1.3, 0.42]}
              renderOrder={5}
            />
            <mesh
              geometry={canalixEyeGeometry}
              material={canalixEyeMaterial}
              position={[0.056, 0, 0]}
              scale={[0.92, 1.3, 0.42]}
              renderOrder={5}
            />
          </group>
        </group>
      ) : (
        <>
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
        </>
      )}
    </group>
  );
}
