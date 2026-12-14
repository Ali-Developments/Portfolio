"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

import { DESTINATION_BY_ID, type DestinationId } from "@/config/destinations";

const INDEX_ORDER: readonly DestinationId[] = [
  "devsim-ai", "studentops-ai", "petronarm-ai", "about-me", "technical-expertise", "contact",
];

interface DestinationIndexMenuProps {
  variant?: "orbital" | "destination";
  onSelectOrbit?: (id: DestinationId) => void;
}

export function DestinationIndexMenu({
  variant = "destination",
  onSelectOrbit,
}: DestinationIndexMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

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
  children: React.ReactNode;
}

export function DestinationShell({
  sectionLabel,
  children,
}: DestinationShellProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !contentRef.current) return;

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
  }, [reducedMotion]);

  return (
    <div className="dest-page-root">
      <header className="dest-topbar">
        <Link href="/" className="back-orbit-btn">
          <span aria-hidden="true">←</span>
          <span>Back to Orbit</span>
        </Link>

        <div className="dest-topbar-right">
          <span className="dest-topbar-context">{sectionLabel}</span>
          <DestinationIndexMenu variant="destination" />
        </div>
      </header>

      <main ref={contentRef} className="dest-main">
        {children}
      </main>
    </div>
  );
}
