"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { PROFILE_IDENTITY } from "@/config/portfolio-data";
import { useMotionPreference } from "@/hooks/useMotionPreference";
import { PlatformIcon, type SocialPlatform } from "@/components/icons/SocialIconLink";

interface ChannelItem {
  id: string;
  platform: SocialPlatform;
  name: string;
  displayValue: string;
  href: string;
  external: boolean;
}

const CHANNELS: readonly ChannelItem[] = [
  {
    id: "email",
    platform: "email",
    name: "Email",
    displayValue: PROFILE_IDENTITY.email,
    href: `mailto:${PROFILE_IDENTITY.email}`,
    external: false,
  },
  {
    id: "linkedin",
    platform: "linkedin",
    name: "LinkedIn",
    displayValue: `linkedin.com/in/${PROFILE_IDENTITY.linkedinHandle}`,
    href: PROFILE_IDENTITY.linkedinUrl,
    external: true,
  },
  {
    id: "github",
    platform: "github",
    name: "GitHub",
    displayValue: `github.com/${PROFILE_IDENTITY.githubHandle}`,
    href: PROFILE_IDENTITY.githubUrl,
    external: true,
  },
  {
    id: "mostaql",
    platform: "mostaql",
    name: "Mostaql",
    displayValue: `mostaql.com/u/${PROFILE_IDENTITY.mostaqlHandle}`,
    href: PROFILE_IDENTITY.mostaqlUrl,
    external: true,
  },
] as const;

function ArrowUpRightIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="contact-arrow-svg">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 14.5 14.5 5.5m0 0H7.25m7.25 0v7.25"
      />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="contact-arrow-svg">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10 3.75v8.75m0 0-3.25-3.25M10 12.5l3.25-3.25M4.25 14.75v.5a1.5 1.5 0 0 0 1.5 1.5h8.5a1.5 1.5 0 0 0 1.5-1.5v-.5"
      />
    </svg>
  );
}

function CopyIcon({ copied }: { copied: boolean }) {
  if (copied) {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true" className="contact-copy-svg">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.5 10.5 8.25 14.25 15.5 6.5"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className="contact-copy-svg">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7.5 7.5V5.25A1.75 1.75 0 0 1 9.25 3.5h6A1.75 1.75 0 0 1 17 5.25v6a1.75 1.75 0 0 1-1.75 1.75H13M4.75 7.5h6A1.75 1.75 0 0 1 12.5 9.25v6A1.75 1.75 0 0 1 10.75 17h-6A1.75 1.75 0 0 1 3 15.25v-6A1.75 1.75 0 0 1 4.75 7.5Z"
      />
    </svg>
  );
}

export function ContactExperience() {
  const { prefersReducedMotion, userPaused } = useMotionPreference();
  const motionPaused = prefersReducedMotion || userPaused;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(PROFILE_IDENTITY.email);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      className={`contact-stage${motionPaused ? " contact-motion-paused" : ""}`}
      aria-labelledby="contact-hero-title"
    >
      {/* Decorative orbital trajectory (upper-right) & planetary curvature (bottom-left) */}
      <div className="contact-ambient" aria-hidden="true">
        <svg className="contact-ambient-orbit" viewBox="0 0 420 240" fill="none">
          <ellipse
            cx="235"
            cy="118"
            rx="176"
            ry="52"
            transform="rotate(-22 235 118)"
            stroke="rgba(145, 182, 232, 0.22)"
            strokeWidth="1.25"
            strokeDasharray="6 8"
          />
          <circle cx="80" cy="176" r="4" fill="#91B6E8" />
          <circle cx="388" cy="60" r="6" fill="#C6DCFA" className="contact-ambient-node" />
        </svg>
        <div className="contact-planet-arc" />
      </div>

      <div className="contact-container">
        <header className="contact-hero">
          <p className="contact-eyebrow">CONTACT</p>
          <h1 id="contact-hero-title" className="contact-headline">
            Let&apos;s Connect<span className="contact-headline-dot">.</span>
          </h1>
          <div className="contact-accent-line" aria-hidden="true" />
        </header>

        <div className="contact-grid">
          {/* Left column (~38%): Personal Identity Card */}
          <aside className="contact-identity-card" aria-label="Ali Mostafa Identity">
            <div className="contact-portrait-stage">
              <div className="contact-portrait-frame">
                <Image
                  src="/images/resume/ali-mostafa-portrait.jpg"
                  alt="Ali Mostafa"
                  width={328}
                  height={328}
                  priority
                  className="contact-portrait-img"
                />
              </div>
              <svg
                className="contact-portrait-orbit"
                viewBox="0 0 260 200"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="contactOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(145, 182, 232, 0.08)" />
                    <stop offset="55%" stopColor="rgba(145, 182, 232, 0.55)" />
                    <stop offset="100%" stopColor="rgba(198, 220, 250, 0.78)" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="130"
                  cy="112"
                  rx="116"
                  ry="40"
                  transform="rotate(-17 130 112)"
                  stroke="url(#contactOrbitGrad)"
                  strokeWidth="1.5"
                />
                <circle cx="206" cy="120" r="4.5" fill="#C6DCFA" className="contact-orbit-node" />
              </svg>
            </div>

            <div className="contact-identity-meta">
              <h2 className="contact-identity-name">{PROFILE_IDENTITY.name}</h2>
              <p className="contact-identity-role">Agentic AI Engineer</p>
              <p className="contact-identity-location">
                <span className="contact-location-icon" aria-hidden="true">
                  <PlatformIcon platform="location" />
                </span>
                <span>{PROFILE_IDENTITY.location}</span>
              </p>
            </div>

            <div className="contact-identity-actions">
              <Link href="/resume" className="contact-btn-primary">
                <span>View Resume</span>
                <ArrowUpRightIcon />
              </Link>
              <a
                href="/Ali_Mostafa_Resume.pdf"
                download="Ali_Mostafa_Resume.pdf"
                className="contact-btn-secondary"
              >
                <span>Download CV</span>
                <DownloadIcon />
              </a>
            </div>
          </aside>

          {/* Right column (~62%): Four Horizontal Communication Channels */}
          <div className="contact-channels-col" role="region" aria-label="Communication Channels">
            <ul className="contact-channels-list">
              {CHANNELS.map((channel) => {
                if (channel.id === "email") {
                  return (
                    <li key={channel.id} className="contact-channel-item">
                      <div className="contact-channel-card contact-channel-card-email">
                        <a
                          href={channel.href}
                          className="contact-channel-main"
                          aria-label={`${channel.name}: ${channel.displayValue}`}
                        >
                          <span className={`contact-channel-badge contact-badge-${channel.platform}`} aria-hidden="true">
                            <PlatformIcon platform={channel.platform} />
                          </span>
                          <span className="contact-channel-text">
                            <span className="contact-channel-name">{channel.name}</span>
                            <span className="contact-channel-value">{channel.displayValue}</span>
                          </span>
                          <span className="contact-channel-arrow" aria-hidden="true">
                            <ArrowUpRightIcon />
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyEmail}
                          className={`contact-copy-btn${copied ? " is-copied" : ""}`}
                          aria-label={copied ? "Email copied to clipboard" : "Copy email address"}
                          title={copied ? "Copied" : "Copy email"}
                        >
                          <CopyIcon copied={copied} />
                          <span className="contact-copy-label">{copied ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                    </li>
                  );
                }

                return (
                  <li key={channel.id} className="contact-channel-item">
                    <a
                      href={channel.href}
                      target={channel.external ? "_blank" : undefined}
                      rel={channel.external ? "noopener noreferrer" : undefined}
                      className="contact-channel-card contact-channel-link"
                      aria-label={`${channel.name}: ${channel.displayValue} (opens in a new tab)`}
                    >
                      <span className={`contact-channel-badge contact-badge-${channel.platform}`} aria-hidden="true">
                        <PlatformIcon platform={channel.platform} />
                      </span>
                      <span className="contact-channel-text">
                        <span className="contact-channel-name">{channel.name}</span>
                        <span className="contact-channel-value">{channel.displayValue}</span>
                      </span>
                      <span className="contact-channel-arrow" aria-hidden="true">
                        <ArrowUpRightIcon />
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <p className="sr-only" aria-live="polite">
              {copied ? "Email address copied to clipboard." : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

