"use client";

import { useEffect, useState } from "react";
import {
  getSceneMetricsForViewport,
  type ResponsiveSceneMetrics,
} from "@/lib/webgl";

const DEFAULT_METRICS = getSceneMetricsForViewport(1440, 900);

export function useViewportTier(): ResponsiveSceneMetrics {
  const [metrics, setMetrics] =
    useState<ResponsiveSceneMetrics>(DEFAULT_METRICS);

  useEffect(() => {
    const update = () => {
      setMetrics(
        getSceneMetricsForViewport(window.innerWidth, window.innerHeight),
      );
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  return metrics;
}
