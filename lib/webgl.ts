export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    if (!gl) {
      return false;
    }
    const loseExt = gl.getExtension("WEBGL_lose_context");
    loseExt?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export type ViewportTier = "desktop" | "tablet" | "mobile";

export interface ResponsiveSceneMetrics {
  tier: ViewportTier;
  cameraPosition: [number, number, number];
  fov: number;
  dpr: [number, number];
  orbitTubularSegments: number;
  orbitalScale: number;
  focusScreenOffsetX: number;
  focusScreenOffsetY: number;
}

export function getSceneMetricsForViewport(
  width: number,
  height: number,
): ResponsiveSceneMetrics {
  const aspect = width / Math.max(height, 1);

  if (width < 768) {
    return {
      tier: "mobile",
      cameraPosition: [0, 0.12, aspect < 0.65 ? 16.4 : 12.6],
      fov: 44,
      dpr: [1, 1.5],
      orbitTubularSegments: 112,
      orbitalScale: 0.84,
      focusScreenOffsetX: 0,
      focusScreenOffsetY: -0.65,
    };
  }

  if (width < 1100) {
    return {
      tier: "tablet",
      cameraPosition: [0, 0.1, 12.6],
      fov: 42,
      dpr: [1, 1.75],
      orbitTubularSegments: 144,
      orbitalScale: 0.86,
      focusScreenOffsetX: 0.72,
      focusScreenOffsetY: 0,
    };
  }

  return {
    tier: "desktop",
    cameraPosition: [0, 0.08, 10.4],
    fov: 40,
    dpr: [1, 2],
    orbitTubularSegments: 168,
    orbitalScale: 0.96,
    focusScreenOffsetX: 0.92,
    focusScreenOffsetY: 0,
  };
}
