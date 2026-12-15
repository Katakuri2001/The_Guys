"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "theguys-brand-intro-seen";
const ANIMATION_MS = 2600;
const REDUCED_ANIMATION_MS = 500;

export function BrandIntro() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startFrameRef = useRef<number | null>(null);

  const finish = useCallback(() => {
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    if (doneTimerRef.current) clearTimeout(doneTimerRef.current);

    setExiting(true);
    exitTimerRef.current = setTimeout(() => {
      try {
        window.sessionStorage.setItem(SESSION_KEY, "true");
      } catch {
        // Storage can be unavailable; the intro simply repeats next page load.
      }
      document.body.classList.remove("brand-intro-open");
      setVisible(false);
      setExiting(false);
    }, 550);
  }, []);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SESSION_KEY) === "true";
    } catch {
      seen = false;
    }
    if (seen) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.body.classList.add("brand-intro-open");
    startFrameRef.current = window.requestAnimationFrame(() => {
      setVisible(true);
      doneTimerRef.current = setTimeout(finish, reducedMotion ? REDUCED_ANIMATION_MS : ANIMATION_MS);
    });

    return () => {
      if (startFrameRef.current !== null) window.cancelAnimationFrame(startFrameRef.current);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      document.body.classList.remove("brand-intro-open");
    };
  }, [finish, pathname]);

  useEffect(() => {
    if (!visible) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") finish();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, finish]);

  if (!visible || pathname?.startsWith("/admin")) return null;

  return (
    <div
      className={`brand-intro ${exiting ? "brand-intro--exiting" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="The Guys opening animation"
      onClick={finish}
    >
      <div className="brand-intro-grid" aria-hidden="true" />
      <div className="brand-intro-frame">
        <span className="brand-intro-index" aria-hidden="true">TG / 01</span>
        <div className="brand-intro-lockup">
          <div className="brand-intro-sweep" aria-hidden="true" />
          <img
            src="/images/the-guys-logo.png"
            alt="The Guys — Marketing Agency"
            width={803}
            height={298}
            draggable={false}
          />
        </div>
        <p className="brand-intro-caption">Marketing agency</p>
        <div className="brand-intro-progress" aria-hidden="true">
          <span />
        </div>
      </div>
      <button type="button" className="brand-intro-skip" onClick={finish}>
        Skip
      </button>
    </div>
  );
}
