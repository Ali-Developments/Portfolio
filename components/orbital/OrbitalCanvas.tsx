"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { DestinationId } from "@/config/destinations";
import type { MotionVariationConfig } from "@/config/motion";
import { isWebGLAvailable, type ResponsiveSceneMetrics } from "@/lib/webgl";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { OrbitalScene } from "./OrbitalScene";
import { ProjectedLabels, type ProjectedLabelRefs } from "./ProjectedLabels";

function ContextEvents({ onLoss }: { onLoss: (lost: boolean) => void }) {
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      onLoss(true);
    };
    const restored = () => onLoss(false);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);
    if (canvas.getContext("webgl2")?.isContextLost()) onLoss(true);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, [canvas, onLoss]);

  return null;
}

interface OrbitalCanvasProps {
  metrics: ResponsiveSceneMetrics;
  variation: MotionVariationConfig;
  hoveredId: DestinationId | null;
  selectedId: DestinationId | null;
  coreFocused?: boolean;
  showCanalixCore?: boolean;
  coreLabel?: {
    title: string;
    subtitle?: string;
  };
  resetCounter: number;
  cinematicTrigger: number;
  reducedMotion: boolean;
  awakeningActive?: boolean;
  onAwakeningPhase?: (phase: "signal" | "canalix" | "network" | "motion" | "done") => void;
  onAwakeningComplete?: () => void;
  onHover: (id: DestinationId | null) => void;
  onCoreHoverChange?: (hovered: boolean) => void;
  onSelect: (id: DestinationId) => void;
  onReset: () => void;
  onCoreActivate?: () => void;
}

export function OrbitalCanvas({
  metrics,
  variation,
  hoveredId,
  selectedId,
  coreFocused = false,
  showCanalixCore = false,
  coreLabel,
  resetCounter,
  cinematicTrigger,
  reducedMotion,
  awakeningActive = false,
  onAwakeningPhase,
  onAwakeningComplete,
  onHover,
  onCoreHoverChange,
  onSelect,
  onReset,
  onCoreActivate,
}: OrbitalCanvasProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [contextLost, setContextLost] = useState<boolean>(false);
  const [coreHovered, setCoreHovered] = useState<boolean>(false);

  const labelRefs = useRef<ProjectedLabelRefs>({
    nodes: [],
    core: null,
  });

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
  }, []);

  const handleCoreHover = (hovered: boolean) => {
    setCoreHovered(hovered);
    onCoreHoverChange?.(hovered);
  };

  useEffect(() => {
    if (contextLost) {
      document.body.style.cursor = "auto";
      setCoreHovered(false);
      onCoreHoverChange?.(false);
      onHover(null);
    }
  }, [contextLost, onCoreHoverChange, onHover]);

  if (webglReady === null) return null;
  const fallback = (
    <WebGLFallback
      hoveredId={hoveredId}
      selectedId={selectedId}
      coreLabel={coreLabel}
      onHover={onHover}
      onSelect={onSelect}
      onReset={onReset}
      onCoreActivate={onCoreActivate}
    />
  );
  if (!webglReady) return fallback;

  return (
    <>
      <div
        style={contextLost ? { opacity: 0, pointerEvents: "none" } : undefined}
        inert={contextLost}
        aria-hidden={contextLost}
        className="canvas-layer"
        role="img"
        aria-label="Interactive 3D orbital system with six navigable destinations around a central wireframe core"
      >
        <Canvas
          dpr={metrics.dpr}
          camera={{
            position: metrics.cameraPosition,
            fov: metrics.fov,
            near: 0.1,
            far: 60,
          }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          frameloop={contextLost ? "never" : "always"}
        >
          <ContextEvents onLoss={setContextLost} />
          <OrbitalScene
            metrics={metrics}
            variation={variation}
            hoveredId={hoveredId}
            selectedId={selectedId}
            coreHovered={coreHovered}
            coreFocused={coreFocused}
            showCanalixCore={showCanalixCore}
            resetCounter={resetCounter}
            cinematicTrigger={cinematicTrigger}
            reducedMotion={reducedMotion}
            awakeningActive={awakeningActive}
            onAwakeningPhase={onAwakeningPhase}
            onAwakeningComplete={onAwakeningComplete}
            labelRefs={labelRefs}
            onHover={onHover}
            onCoreHover={handleCoreHover}
            onSelect={onSelect}
            onReset={onReset}
            onCoreActivate={onCoreActivate}
          />
        </Canvas>

        <ProjectedLabels
          labelRefs={labelRefs}
          hoveredId={hoveredId}
          selectedId={selectedId}
          coreHovered={coreHovered}
          coreFocused={coreFocused}
          coreLabel={coreLabel}
          isMobile={metrics.tier === "mobile"}
          onSelect={onSelect}
        />
      </div>
      {contextLost && fallback}
    </>
  );
}
