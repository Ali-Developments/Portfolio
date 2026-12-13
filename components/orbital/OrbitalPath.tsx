"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { OrbitConfig } from "@/config/orbital";
import { createEllipticalTubeGeometry } from "@/lib/orbital-math";

interface OrbitalPathProps {
  config: OrbitConfig;
  tubularSegments: number;
  isHighlighted: boolean;
  isDimmed: boolean;
  dimmedFactor: number;
  showPulse: boolean;
  nodeAngleRef: React.MutableRefObject<number>;
  drawProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying float vDepthFactor;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    // Smooth depth cue: front (+z) is crisper lavender, back (-z) recedes into deeper violet
    vDepthFactor = clamp((worldPos.z + 3.2) / 6.4, 0.0, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform vec3 uHighlightColor;
  uniform float uOpacity;
  uniform float uHighlight;
  uniform float uDrawProgress;
  uniform float uNodeProgress;
  uniform float uPulseStrength;

  varying vec2 vUv;
  varying float vDepthFactor;

  void main() {
    float arcPos = vUv.x;

    // Cinematic draw-in reveal along curve perimeter
    float drawMask = 1.0;
    if (uDrawProgress < 0.999) {
      drawMask = 1.0 - smoothstep(max(uDrawProgress - 0.04, 0.0), uDrawProgress + 0.001, arcPos);
    }
    if (drawMask <= 0.005) {
      discard;
    }

    // Subtle leading spark during draw-in
    float drawHead = smoothstep(0.055, 0.0, abs(arcPos - uDrawProgress)) * step(uDrawProgress, 0.992) * step(0.01, uDrawProgress);

    // Smooth proximity sheen near the travelling node along closed loop [0, 1]
    float rawDist = abs(arcPos - fract(uNodeProgress));
    float loopDist = max(min(rawDist, 1.0 - rawDist), 0.0);
    float nodeProximity = exp(-loopDist * 11.0) * (0.24 + uHighlight * 0.48 + uPulseStrength * 0.3);

    // Smooth front-to-back depth luminance without harsh seams
    float depthShade = mix(0.42, 1.0, vDepthFactor);
    vec3 baseColor = mix(uSecondaryColor, uPrimaryColor, depthShade);
    vec3 finalColor = mix(
      baseColor,
      uHighlightColor,
      clamp(uHighlight * 0.56 + nodeProximity * 0.52 + drawHead * 0.85, 0.0, 1.0)
    );

    float alpha = uOpacity * mix(0.58, 1.0, vDepthFactor);
    alpha = clamp(alpha + nodeProximity * 0.2 + drawHead * 0.48, 0.0, 0.95) * drawMask;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export function OrbitalPath({
  config,
  tubularSegments,
  isHighlighted,
  isDimmed,
  dimmedFactor,
  showPulse,
  nodeAngleRef,
  drawProgressRef,
  reducedMotion,
}: OrbitalPathProps) {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);

  const geometry = useMemo(
    () =>
      createEllipticalTubeGeometry(
        config,
        config.tubeRadius,
        tubularSegments,
        6,
      ),
    [config, tubularSegments],
  );

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending,
      uniforms: {
        uPrimaryColor: { value: new THREE.Color(config.lineColor) },
        uSecondaryColor: { value: new THREE.Color(config.secondaryColor) },
        uHighlightColor: { value: new THREE.Color("#E5E0FF") },
        uOpacity: { value: config.lineOpacity },
        uHighlight: { value: 0 },
        uDrawProgress: { value: 1 },
        uNodeProgress: { value: 0 },
        uPulseStrength: { value: 0 },
      },
    });
  }, [config.lineColor, config.secondaryColor, config.lineOpacity]);

  useEffect(() => {
    materialRef.current = material;
    return () => {
      material.dispose();
    };
  }, [material]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((_, delta) => {
    const mat = materialRef.current;
    if (!mat) return;

    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 7.5);

    const targetHighlight = isHighlighted ? 1 : 0;
    const targetOpacity = isHighlighted
      ? Math.min(config.lineOpacity * config.highlightIntensity, 0.96)
      : isDimmed
        ? config.lineOpacity * dimmedFactor
        : config.lineOpacity;
    const targetPulse = showPulse ? 1 : 0;

    mat.uniforms.uHighlight.value +=
      (targetHighlight - mat.uniforms.uHighlight.value) * lerpRate;
    mat.uniforms.uOpacity.value +=
      (targetOpacity - mat.uniforms.uOpacity.value) * lerpRate;
    mat.uniforms.uPulseStrength.value +=
      (targetPulse - mat.uniforms.uPulseStrength.value) * lerpRate;
    mat.uniforms.uDrawProgress.value = drawProgressRef.current;

    const twoPi = Math.PI * 2;
    const normalizedAngle =
      (((nodeAngleRef.current % twoPi) + twoPi) % twoPi) / twoPi;
    mat.uniforms.uNodeProgress.value = normalizedAngle;
  });

  return <mesh geometry={geometry} material={material} renderOrder={1} />;
}
