"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import {
  CANALIX_CORE_DESTINATION,
  DESTINATION_BY_ID,
  type DestinationId,
} from "@/config/destinations";
import type {
  CanalixContextId,
  LivingEnvironmentVariant,
} from "@/config/canalix";
import { CanalixAvatar } from "@/components/canalix/CanalixAvatar";
import { CanalixCompanion } from "@/components/canalix/CanalixCompanion";
import { DynamicPageEnvironment } from "@/components/living/DynamicPageEnvironment";

const INDEX_ORDER: readonly DestinationId[] = [
  "devsim-ai", "studentops-ai", "petronarm-ai", "about-me", "technical-expertise", "contact",
];

interface DestinationIndexMenuProps {
  variant?: "orbital" | "destination";
  onSelectOrbit?: (id: DestinationId) => void;
  onSelectCore?: () => void;
}

export function DestinationIndexMenu({
  variant = "destination",
  onSelectOrbit,
  onSelectCore,
}: DestinationIndexMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const { prefersReducedMotion, userPaused, toggleMotionPause } = useMotionPreference();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div
      className="index-menu-wrap"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className="minimal-control-btn"
        aria-expanded={open}
        aria-controls={open ? "orbital-destination-index" : undefined}
        onClick={() => setOpen((v) => !v)}
      >
        <span>{open ? "Close" : "Index"}</span>
      </button>

      {open && (
        <>
          <div
            className="index-backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <nav
            id="orbital-destination-index"
            className="index-popover"
            aria-label="Portfolio destinations"
          >
            <p className="index-popover-label">Central Core</p>
            <ul className="index-list" style={{ marginBottom: "10px" }}>
              <li>
                {variant === "orbital" && onSelectCore ? (
                  <button
                    type="button"
                    className="index-item index-item-core"
                    onClick={() => {
                      setOpen(false);
                      onSelectCore();
                    }}
                  >
                    <span className="index-item-key">
                      {CANALIX_CORE_DESTINATION.shortcutKey}
                    </span>
                    <span className="index-item-title index-item-title-with-avatar">
                      <CanalixAvatar expression="idle" size={22} />
                      <span>{CANALIX_CORE_DESTINATION.name}</span>
                    </span>
                    <span className="index-item-kind">Core</span>
                  </button>
                ) : (
                  <Link
                    href={CANALIX_CORE_DESTINATION.href}
                    className="index-item index-item-core"
                    aria-current={
                      pathname === CANALIX_CORE_DESTINATION.href ||
                      pathname === CANALIX_CORE_DESTINATION.legacyHref
                        ? "page"
                        : undefined
                    }
                    onClick={() => setOpen(false)}
                  >
                    <span className="index-item-key">
                      {CANALIX_CORE_DESTINATION.shortcutKey}
                    </span>
                    <span className="index-item-title index-item-title-with-avatar">
                      <CanalixAvatar expression="idle" size={22} />
                      <span>{CANALIX_CORE_DESTINATION.name}</span>
                    </span>
                    <span className="index-item-kind">Core</span>
                  </Link>
                )}
              </li>
            </ul>

            <p className="index-popover-label">Orbital Destinations</p>
            <ul className="index-list">
              {INDEX_ORDER.map((id) => {
                const item = DESTINATION_BY_ID[id];
                const isCurrent = pathname === item.href;
                if (variant === "orbital" && onSelectOrbit) {
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="index-item"
                        onClick={() => {
                          setOpen(false);
                          onSelectOrbit(item.id);
                        }}
                      >
                        <span className="index-item-key">{item.shortcutKey}</span>
                        <span className="index-item-title">{item.name}</span>
                        <span className="index-item-kind">{item.category === "Profile" ? "Profile" : "Work"}</span>
                      </button>
                    </li>
                  );
                }

                return (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="index-item"
                      aria-current={isCurrent ? "page" : undefined}
                      onClick={() => setOpen(false)}
                    >
                      <span className="index-item-key">{item.shortcutKey}</span>
                      <span className="index-item-title">{item.name}</span>
                      <span className="index-item-kind">{item.category === "Profile" ? "Profile" : "Work"}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="index-secondary">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  className="index-secondary-link index-mobile-motion"
                  aria-pressed={userPaused}
                  onClick={toggleMotionPause}
                >
                  {userPaused ? "Resume motion" : "Pause motion"}
                </button>
              )}
              <Link
                href="/resume"
                className="index-secondary-link"
                onClick={() => setOpen(false)}
              >
                Resume
              </Link>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}

interface DestinationShellProps {
  sectionLabel: string;
  environment?: LivingEnvironmentVariant;
  companionContext?: CanalixContextId;
  hideCompanion?: boolean;
  children: React.ReactNode;
}

export function DestinationShell({
  sectionLabel,
  environment = "none",
  companionContext = "home",
  hideCompanion = false,
  children,
}: DestinationShellProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const {
    prefersReducedMotion,
    userPaused,
    motionReduced,
    toggleMotionPause,
  } = useMotionPreference();

  useEffect(() => {
    if (
      motionReduced ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !contentRef.current
    ) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.52,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        },
      );
    }, contentRef);

    return () => ctx.revert();
  }, [motionReduced]);

  return (
    <div className="dest-page-root">
      <DynamicPageEnvironment variant={environment} />

      <header className="dest-topbar">
        <Link href="/" className="back-orbit-btn">
          <span aria-hidden="true">←</span>
          <span>Back to Orbit</span>
        </Link>

        <div className="dest-topbar-right">
          <span className="dest-topbar-context">{sectionLabel}</span>
          {!prefersReducedMotion && (
            <button
              type="button"
              className="minimal-control-btn motion-toggle-btn"
              aria-pressed={userPaused}
              onClick={toggleMotionPause}
            >
              {userPaused ? "Resume motion" : "Pause motion"}
            </button>
          )}
          <DestinationIndexMenu variant="destination" />
        </div>
      </header>

      <main ref={contentRef} className="dest-main">
        {children}
      </main>

      {!hideCompanion && <CanalixCompanion contextId={companionContext} />}
    </div>
  );
}
