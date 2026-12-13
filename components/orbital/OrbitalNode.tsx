"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { DestinationConfig } from "@/config/destinations";
import type { NodeGeometryType, OrbitConfig } from "@/config/orbital";
import {
  createOrbitQuaternion,
  evaluateOrbitPoint,
  getSemiMinorAxis,
  integratedVelocity,
} from "@/lib/orbital-math";

interface OrbitalNodeProps {
  orbit: OrbitConfig;
  destination: DestinationConfig;
  speedMultiplier: number;
  hoverSlowdownFactor: number;
  isHovered: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  reducedMotion: boolean;
  nodeAngleRef: React.MutableRefObject<number>;
  worldPositionTarget: THREE.Vector3;
  revealProgressRef: React.MutableRefObject<number>;
  onHover: (id: DestinationConfig["id"] | null) => void;
  onSelect: (id: DestinationConfig["id"]) => void;
}

const HALO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;

  void main() {
    float dist = length(vUv - vec2(0.5)) * 2.0;
    float softCore = exp(-dist * dist * 5.2);
    float outerAura = exp(-dist * dist * 1.9) * 0.42;
    float alpha = (softCore + outerAura) * uIntensity * smoothstep(1.0, 0.72, dist);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

function createCoreGeometry(
  type: NodeGeometryType,
  size: number,
): THREE.BufferGeometry {
  switch (type) {
    case "octahedron":
      return new THREE.OctahedronGeometry(size, 0);
    case "icosahedron":
      return new THREE.IcosahedronGeometry(size * 0.96, 0);
    case "dodecahedron":
      return new THREE.DodecahedronGeometry(size * 0.94, 0);
    case "diamond": {
      const geo = new THREE.OctahedronGeometry(size, 0);
      geo.scale(0.82, 1.28, 0.82);
      return geo;
    }
    case "tetrahedron":
      return new THREE.TetrahedronGeometry(size * 1.08, 0);
    case "box":
      return new THREE.BoxGeometry(size * 1.25, size * 1.25, size * 1.25);
  }
}

export function OrbitalNode({
  orbit,
  destination,
  speedMultiplier,
  hoverSlowdownFactor,
  isHovered,
  isSelected,
  isDimmed,
  reducedMotion,
  nodeAngleRef,
  worldPositionTarget,
  revealProgressRef,
  onHover,
  onSelect,
}: OrbitalNodeProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const coreMeshRef = useRef<THREE.Mesh | null>(null);
  const ringMeshRef = useRef<THREE.Mesh | null>(null);
  const haloMeshRef = useRef<THREE.Mesh | null>(null);
  const velocityFactorRef = useRef(1);
  const currentScaleRef = useRef(1);

  const semiMinor = useMemo(
    () => getSemiMinorAxis(orbit.radius, orbit.eccentricity),
    [orbit.radius, orbit.eccentricity],
  );

  const orbitQuat = useMemo(
    () =>
      createOrbitQuaternion(
        orbit.inclination,
        orbit.precession,
        orbit.rotation,
      ),
    [orbit.inclination, orbit.precession, orbit.rotation],
  );

  const coreGeometry = useMemo(
    () => createCoreGeometry(orbit.nodeGeometry, orbit.nodeSize),
    [orbit.nodeGeometry, orbit.nodeSize],
  );

  const ringGeometry = useMemo(
    () => new THREE.TorusGeometry(orbit.nodeSize * 2.25, 0.0085, 10, 48),
    [orbit.nodeSize],
  );

  const haloGeometry = useMemo(
    () => new THREE.PlaneGeometry(orbit.nodeSize * 8.4, orbit.nodeSize * 8.4),
    [orbit.nodeSize],
  );

  const hitGeometry = useMemo(() => new THREE.SphereGeometry(0.36, 12, 12), []);

  const coreMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color("#F4F2FF"),
        transparent: true,
        opacity: 0.96,
      }),
    [],
  );

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(orbit.lineColor),
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      }),
    [orbit.lineColor],
  );

  const haloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: new THREE.Color(orbit.lineColor) },
          uIntensity: { value: 0.52 },
        },
      }),
    [orbit.lineColor],
  );

  const hitMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        visible: false, // Keep raycasting without submitting a transparent draw.
      }),
    [],
  );

  useEffect(() => {
    return () => {
      coreGeometry.dispose();
      ringGeometry.dispose();
      haloGeometry.dispose();
      hitGeometry.dispose();
      coreMaterial.dispose();
      ringMaterial.dispose();
      haloMaterial.dispose();
      hitMaterial.dispose();
    };
  }, [
    coreGeometry,
    ringGeometry,
    haloGeometry,
    hitGeometry,
    coreMaterial,
    ringMaterial,
    haloMaterial,
    hitMaterial,
  ]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const lerpRate = reducedMotion ? 1 : 1 - Math.exp(-dt * 6.5);

    const targetVelocity = reducedMotion
      ? 0
      : isSelected
        ? 0.03
        : isHovered
          ? hoverSlowdownFactor
          : 1;

    if (!reducedMotion) {
      const travel = integratedVelocity(velocityFactorRef.current, targetVelocity, dt, 6.5);
      nodeAngleRef.current += orbit.animationSpeed * speedMultiplier * travel;
    }
    velocityFactorRef.current +=
      (targetVelocity - velocityFactorRef.current) * lerpRate;

    evaluateOrbitPoint(
      worldPositionTarget,
      orbit.radius,
      semiMinor,
      orbitQuat,
      nodeAngleRef.current,
    );

    const group = groupRef.current;
    if (group) {
      group.position.copy(worldPositionTarget);

      const reveal = revealProgressRef.current;
      const targetScale =
        (isSelected ? 1.38 : isHovered ? 1.26 : isDimmed ? 0.86 : 1.0) * reveal;
      currentScaleRef.current +=
        (targetScale - currentScaleRef.current) * lerpRate;
      group.scale.setScalar(Math.max(currentScaleRef.current, 0.0001));
    }

    if (coreMeshRef.current && !reducedMotion) {
      coreMeshRef.current.rotation.y += dt * 0.75;
      coreMeshRef.current.rotation.x += dt * 0.42;
    }

    if (ringMeshRef.current) {
      ringMeshRef.current.quaternion.copy(state.camera.quaternion);
    }
    if (haloMeshRef.current) {
      haloMeshRef.current.quaternion.copy(state.camera.quaternion);
    }

    const targetCoreOpacity = isDimmed ? 0.42 : 0.98;
    const targetRingOpacity =
      isHovered || isSelected ? 0.96 : isDimmed ? 0.24 : 0.62;
    const targetHaloIntensity =
      isHovered || isSelected ? 0.92 : isDimmed ? 0.2 : 0.56;

    coreMaterial.opacity +=
      (targetCoreOpacity - coreMaterial.opacity) * lerpRate;
    ringMaterial.opacity +=
      (targetRingOpacity - ringMaterial.opacity) * lerpRate;
    haloMaterial.uniforms.uIntensity.value +=
      (targetHaloIntensity - haloMaterial.uniforms.uIntensity.value) * lerpRate;
  }, -0.5);

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = "pointer";
    onHover(destination.id);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = "auto";
    onHover(null);
  };

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(destination.id);
  };

  return (
    <group ref={groupRef}>
      <mesh
        geometry={hitGeometry}
        material={hitMaterial}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      />

      <mesh
        ref={haloMeshRef}
        geometry={haloGeometry}
        material={haloMaterial}
        renderOrder={2}
      />

      <mesh
        ref={ringMeshRef}
        geometry={ringGeometry}
        material={ringMaterial}
        renderOrder={3}
      />

      <mesh
        ref={coreMeshRef}
        geometry={coreGeometry}
        material={coreMaterial}
        renderOrder={4}
      />
    </group>
  );
}
