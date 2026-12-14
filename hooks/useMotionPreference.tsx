"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useReducedMotion } from "./useReducedMotion";

const MOTION_PAUSE_STORAGE_KEY = "canalix_portfolio_motion_paused";

interface MotionPreferenceValue {
  prefersReducedMotion: boolean;
  userPaused: boolean;
  motionReduced: boolean;
  toggleMotionPause: () => void;
  setUserPaused: (paused: boolean) => void;
}

const MotionPreferenceContext = createContext<MotionPreferenceValue | null>(
  null,
);

export function MotionPreferenceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [userPaused, setUserPausedState] = useState(false);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(MOTION_PAUSE_STORAGE_KEY);
      if (saved === "1") {
        setUserPausedState(true);
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const setUserPaused = useCallback((paused: boolean) => {
    setUserPausedState(paused);
    try {
      window.sessionStorage.setItem(
        MOTION_PAUSE_STORAGE_KEY,
        paused ? "1" : "0",
      );
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const toggleMotionPause = useCallback(() => {
    setUserPaused(!userPaused);
  }, [setUserPaused, userPaused]);

  const motionReduced = prefersReducedMotion || userPaused;

  useEffect(() => {
    document.documentElement.dataset.motionPaused = motionReduced
      ? "true"
      : "false";
  }, [motionReduced]);

  const value = useMemo<MotionPreferenceValue>(
    () => ({
      prefersReducedMotion,
      userPaused,
      motionReduced,
      toggleMotionPause,
      setUserPaused,
    }),
    [
      prefersReducedMotion,
      userPaused,
      motionReduced,
      toggleMotionPause,
      setUserPaused,
    ],
  );

  return (
    <MotionPreferenceContext.Provider value={value}>
      {children}
    </MotionPreferenceContext.Provider>
  );
}

export function useMotionPreference(): MotionPreferenceValue {
  const ctx = useContext(MotionPreferenceContext);
  const fallbackReduced = useReducedMotion();
  if (!ctx) {
    return {
      prefersReducedMotion: fallbackReduced,
      userPaused: false,
      motionReduced: fallbackReduced,
      toggleMotionPause: () => {},
      setUserPaused: () => {},
    };
  }
  return ctx;
}
