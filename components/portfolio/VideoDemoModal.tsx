"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";

interface VideoDemoModalProps {
  projectName: string;
  videoSrc: string;
  posterSrc: string;
  trigger: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  kickerLabel?: string;
}

export function VideoDemoModal({
  projectName,
  videoSrc,
  posterSrc,
  trigger,
  onClose,
  kickerLabel = "Product Demo",
}: VideoDemoModalProps) {
  const modal = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("Loading video…");

  useLayoutEffect(() => {
    const dialog = modal.current!;
    const player = video.current!;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(dialog, { opacity: 0 }, { opacity: 1, duration: 0.24, ease: "power2.out" });
      gsap.fromTo(".video-modal-dialog", { opacity: 0, y: 12, scale: 0.985 },
        { opacity: 1, y: 0, scale: 1, duration: 0.34, ease: "power3.out" });
    }, dialog);

    let active = true;
    player.src = videoSrc;
    player.play().catch((error) => {
      if (active && error.name === "NotAllowedError") {
        setStatus("Select Play to start the demo.");
      }
    });
    return () => {
      active = false;
      player.pause();
      player.removeAttribute("src");
      player.load();
      ctx.revert();
      dialog.close();
      trigger.current?.focus({ preventScroll: true });
      document.body.style.overflow = previous;
    };
  }, [videoSrc, trigger]);

  return (
    <dialog
      ref={modal}
      className="video-modal-backdrop"
      aria-labelledby="video-modal-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="video-modal-dialog">
        <div className="video-modal-header">
          <div>
            <p className="editorial-kicker">{kickerLabel}</p>
            <h2 id="video-modal-title" className="video-modal-title">
              {projectName}
            </h2>
          </div>

          <div className="video-modal-actions">
            <button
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
            ref={video}
            className="video-modal-player"
            onPlaying={() => setStatus("")}
            onCanPlay={() => setStatus("")}
            onWaiting={() => setStatus("Loading video…")}
            onError={() => setStatus("Video unavailable. Close and reopen to retry.")}
            poster={posterSrc}
            controls
            playsInline
            preload="metadata"
            controlsList="nodownload"
          >
            Your browser does not support native HTML5 MP4 video playback.
          </video>
          <span className="video-status" role="status">{status}</span>
        </div>
      </div>
    </dialog>
  );
}
