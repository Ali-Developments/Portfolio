"use client";

import Link from "next/link";
import {
  CANALIX_CONTEXTS,
  CANALIX_IDENTITY,
  type CanalixContextId,
} from "@/config/canalix";
import { CanalixAvatar } from "./CanalixAvatar";

interface CanalixCompanionProps {
  contextId: CanalixContextId;
}

/**
 * Unobtrusive contextual Canalix companion anchored gently at the bottom-right
 * of destination pages. Adapts expression to the active destination and opens
 * /canalix with a validated context identifier (never auto-opens or interrupts).
 */
export function CanalixCompanion({ contextId }: CanalixCompanionProps) {
  const ctx = CANALIX_CONTEXTS[contextId];
  const href =
    contextId === "home"
      ? CANALIX_IDENTITY.primaryRoute
      : `${CANALIX_IDENTITY.primaryRoute}?context=${encodeURIComponent(contextId)}`;

  return (
    <aside
      className="canalix-companion-dock"
      aria-label={`Open ${CANALIX_IDENTITY.agentName} for ${ctx.label}`}
    >
      <Link href={href} className="canalix-companion-pill">
        <CanalixAvatar expression={ctx.companionExpression} size={32} />
        <span className="canalix-companion-copy">
          <span className="canalix-companion-name">Canalix</span>
          <span className="canalix-companion-cue">{ctx.companionCue}</span>
        </span>
      </Link>
    </aside>
  );
}
