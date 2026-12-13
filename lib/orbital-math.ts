import * as THREE from "three";
import type { OrbitConfig } from "@/config/orbital";

/** Integrate exponentially damped velocity over the frame, including transitions. */
export function integratedVelocity(
  initial: number,
  target: number,
  dt: number,
  rate: number,
): number {
  return target * dt + (initial - target) * (-Math.expm1(-rate * dt) / rate);
}

/** Wrap radians to shader UV space, including clockwise motion. */
export function orbitProgress(angle: number): number {
  const turn = Math.PI * 2;
  return ((angle % turn) + turn) % turn / turn;
}

/**
 * Computes the semi-minor axis b from semi-major axis a and eccentricity e:
 * b = a * sqrt(1 - e^2)
 */
export function getSemiMinorAxis(radius: number, eccentricity: number): number {
  const clampedE = Math.min(Math.max(eccentricity, 0), 0.96);
  return radius * Math.sqrt(1 - clampedE * clampedE);
}

/**
 * Precomputed orientation quaternion for an elliptical orbit so per-frame
 * point evaluation requires zero Euler/Quaternion allocations.
 */
export function createOrbitQuaternion(
  inclination: number,
  precession: number,
  rotation: number,
): THREE.Quaternion {
  const euler = new THREE.Euler(inclination, precession, rotation, "ZXY");
  return new THREE.Quaternion().setFromEuler(euler);
}

/**
 * Evaluates a point along an elliptical 3D orbit directly into `target`
 * without allocating any objects. Safe for hot useFrame loops.
 */
export function evaluateOrbitPoint(
  target: THREE.Vector3,
  radius: number,
  semiMinor: number,
  quaternion: THREE.Quaternion,
  angle: number,
  scale = 1,
): THREE.Vector3 {
  target.set(
    Math.cos(angle) * radius * scale,
    Math.sin(angle) * semiMinor * scale,
    0,
  );
  return target.applyQuaternion(quaternion);
}

/**
 * Custom Three.js Curve representing a closed 3D elliptical orbital path.
 * Used once at geometry creation time to build smooth TubeGeometry rings.
 */
export class EllipticalOrbitCurve extends THREE.Curve<THREE.Vector3> {
  private readonly radius: number;
  private readonly semiMinor: number;
  private readonly quaternion: THREE.Quaternion;

  constructor(config: Pick<OrbitConfig, "radius" | "eccentricity" | "inclination" | "precession" | "rotation">) {
    super();
    this.radius = config.radius;
    this.semiMinor = getSemiMinorAxis(config.radius, config.eccentricity);
    this.quaternion = createOrbitQuaternion(
      config.inclination,
      config.precession,
      config.rotation,
    );
  }

  override getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const angle = t * Math.PI * 2;
    return evaluateOrbitPoint(
      optionalTarget,
      this.radius,
      this.semiMinor,
      this.quaternion,
      angle,
    );
  }
}

/**
 * Builds a mathematically twist-free closed TubeGeometry along a planar 3D ellipse
 * using an analytic frame (in-plane radial normal + constant out-of-plane binormal).
 * Eliminates the Frenet-frame flip seam that occurs in generic TubeGeometry on closed curves.
 */
export function createEllipticalTubeGeometry(
  config: Pick<
    OrbitConfig,
    "radius" | "eccentricity" | "inclination" | "precession" | "rotation"
  >,
  tubeRadius: number,
  tubularSegments: number,
  radialSegments = 6,
): THREE.BufferGeometry {
  const a = config.radius;
  const b = getSemiMinorAxis(config.radius, config.eccentricity);
  const quat = createOrbitQuaternion(
    config.inclination,
    config.precession,
    config.rotation,
  );

  const ringCount = tubularSegments + 1;
  const radCount = radialSegments + 1;
  const vertexCount = ringCount * radCount;

  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  const p = new THREE.Vector3();
  const radialDir = new THREE.Vector3();
  const binormal = new THREE.Vector3(0, 0, 1).applyQuaternion(quat).normalize();
  const offset = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const angle = u * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Center point on ellipse in local XY plane
    p.set(cosA * a, sinA * b, 0).applyQuaternion(quat);

    // Analytic outward in-plane normal to ellipse (perpendicular to tangent (-a*sin, b*cos))
    radialDir.set(b * cosA, a * sinA, 0).normalize().applyQuaternion(quat);

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const phi = v * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      offset
        .set(
          radialDir.x * cosP + binormal.x * sinP,
          radialDir.y * cosP + binormal.y * sinP,
          radialDir.z * cosP + binormal.z * sinP,
        )
        .normalize();

      const idx = i * radCount + j;
      positions[idx * 3] = p.x + offset.x * tubeRadius;
      positions[idx * 3 + 1] = p.y + offset.y * tubeRadius;
      positions[idx * 3 + 2] = p.z + offset.z * tubeRadius;

      normals[idx * 3] = offset.x;
      normals[idx * 3 + 1] = offset.y;
      normals[idx * 3 + 2] = offset.z;

      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const aIdx = i * radCount + j;
      const bIdx = (i + 1) * radCount + j;
      const cIdx = (i + 1) * radCount + (j + 1);
      const dIdx = i * radCount + (j + 1);
      indices.push(aIdx, bIdx, dIdx);
      indices.push(bIdx, cIdx, dIdx);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return geometry;
}

/**
 * Evaluates a quadratic Bezier curve between two 3D points with an elevated
 * control point arcing gracefully toward/around the central core. Zero allocations.
 */
export function evaluateSignalArcPoint(
  out: THREE.Vector3,
  start: THREE.Vector3,
  end: THREE.Vector3,
  control: THREE.Vector3,
  t: number,
): THREE.Vector3 {
  const oneMinusT = 1 - t;
  const a = oneMinusT * oneMinusT;
  const b = 2 * oneMinusT * t;
  const c = t * t;

  out.set(
    a * start.x + b * control.x + c * end.x,
    a * start.y + b * control.y + c * end.y,
    a * start.z + b * control.z + c * end.z,
  );
  return out;
}

/**
 * Computes a deterministic SVG 2D projection of an orbit point for the
 * WebGL fallback renderer, reusing the exact same orbital parameters.
 */
export function sampleOrbitPoints2D(
  config: OrbitConfig,
  samples = 96,
  scale = 52,
  cx = 260,
  cy = 200,
): string {
  const semiMinor = getSemiMinorAxis(config.radius, config.eccentricity);
  const quat = createOrbitQuaternion(
    config.inclination,
    config.precession,
    config.rotation,
  );
  const point = new THREE.Vector3();
  const commands: string[] = [];

  for (let i = 0; i <= samples; i++) {
    const angle = (i / samples) * Math.PI * 2;
    evaluateOrbitPoint(point, config.radius, semiMinor, quat, angle);
    // Perspective projection matching default camera z=9.4
    const perspective = 9.4 / (9.4 - point.z);
    const x = cx + point.x * scale * perspective;
    const y = cy - point.y * scale * perspective;
    commands.push(
      `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`,
    );
  }

  return `${commands.join(" ")} Z`;
}

export function projectOrbitPoint2D(
  config: OrbitConfig,
  angle: number,
  scale = 52,
  cx = 260,
  cy = 200,
): { x: number; y: number } {
  const semiMinor = getSemiMinorAxis(config.radius, config.eccentricity);
  const quat = createOrbitQuaternion(
    config.inclination,
    config.precession,
    config.rotation,
  );
  const point = evaluateOrbitPoint(
    new THREE.Vector3(),
    config.radius,
    semiMinor,
    quat,
    angle,
  );
  const perspective = 9.4 / (9.4 - point.z);
  return {
    x: cx + point.x * scale * perspective,
    y: cy - point.y * scale * perspective,
  };
}
