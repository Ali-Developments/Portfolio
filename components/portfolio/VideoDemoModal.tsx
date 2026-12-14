"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface VideoDemoModalProps {
  open: boolean;
  projectName: string;
  videoSrc: string;
  posterSrc: string;
  externalFallbackUrl?: string;
  onClose: () => void;
}

export function VideoDemoModal({
  open,
  projectName,
  videoSrc,
  posterSrc,
  externalFallbackUrl,
  onClose,
}: VideoDemoModalProps) {
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    const ctx = gsap.context(() => {
      if (reducedMotion) return;
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.24, ease: "power2.out" },
        );
      }
      if (dialogRef.current) {
        gsap.fromTo(
          dialogRef.current,
          { autoAlpha: 0, y: 12, scale: 0.985 },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.34,
            ease: "power3.out",
          },
        );
      }
    });

    closeBtnRef.current?.focus();

    // Start playback cleanly from user click gesture; ignore autoplay rejections gracefully
    const videoEl = videoRef.current;
    if (videoEl) {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    }

    return () => {
      if (videoEl) {
        videoEl.pause();
      }
      ctx.revert();
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose, reducedMotion]);

  // Strict lazy loading: mount nothing and request zero video bytes until modal opens
  if (!open) {
    return null;
  }

  return (
    <div
      ref={backdropRef}
      className="video-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-modal-title"
        className="video-modal-dialog"
      >
        <div className="video-modal-header">
          <div>
            <p className="editorial-kicker">Product Demo</p>
            <h2 id="video-modal-title" className="video-modal-title">
              {projectName}
            </h2>
          </div>

          <div className="video-modal-actions">
            {externalFallbackUrl && (
              <a
                href={externalFallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="minimal-control-btn"
              >
                Drive Mirror
              </a>
            )}
            <button
              ref={closeBtnRef}
              type="button"
              className="minimal-control-btn"
              onClick={onClose}
              aria-label={`Close ${projectName} demo video`}
            >
              Close
            </button>
          </div>
        </div>

        <div className="video-modal-stage">
          <video
            ref={videoRef}
            className="video-modal-player"
            src={videoSrc}
            poster={posterSrc}
            controls
            playsInline
            preload="metadata"
            controlsList="nodownload"
          >
            Your browser does not support native HTML5 MP4 video playback.
          </video>
        </div>
      </div>
    </div>
  );
}

