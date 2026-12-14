"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export const ORBIT_ROUTES = [
  { id: "devsim-ai", label: "DevSim AI", kind: "Work", href: "/work/devsim-ai" },
  {
    id: "studentops-ai",
    label: "StudentOps AI",
    kind: "Work",
    href: "/work/studentops-ai",
  },
  {
    id: "petronarm-ai",
    label: "PetroNarm AI",
    kind: "Work",
    href: "/work/petronarm-ai",
  },
  { id: "about-me", label: "About Me", kind: "Profile", href: "/about" },
  {
    id: "technical-expertise",
    label: "Technical Expertise",
    kind: "Profile",
    href: "/expertise",
  },
  { id: "contact", label: "Contact", kind: "Profile", href: "/contact" },
] as const;

interface DestinationIndexMenuProps {
  variant?: "orbital" | "destination";
  onSelectOrbit?: (id: (typeof ORBIT_ROUTES)[number]["id"]) => void;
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
    <div className="index-menu-wrap">
      <button
        ref={triggerRef}
        type="button"
        className="minimal-control-btn"
        aria-expanded={open}
        aria-controls="orbital-destination-index"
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
              {ORBIT_ROUTES.map((item, idx) => {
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
                        <span className="index-item-key">{idx + 1}</span>
                        <span className="index-item-title">{item.label}</span>
                        <span className="index-item-kind">{item.kind}</span>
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
                      <span className="index-item-key">{idx + 1}</span>
                      <span className="index-item-title">{item.label}</span>
                      <span className="index-item-kind">{item.kind}</span>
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
              <Link
                href="/motion-lab"
                className="index-secondary-link"
                onClick={() => setOpen(false)}
              >
                Motion Lab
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
    if (reducedMotion || !contentRef.current) return;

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
