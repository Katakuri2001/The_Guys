"use client";

import { useEffect, useRef } from "react";

/**
 * LogoIntro — cinematic entrance for the real brand lockup image.
 *
 * Sequence (≈1.1s total):
 *   1. Background atmosphere fades in (CSS handled by caller)
 *   2. Logo lockup fades + scales gently into place
 *   3. Hero content becomes active after the logo settles
 *
 * Skips entirely under prefers-reduced-motion — renders final state immediately.
 * Never traps the user: a user click on any CTA short-circuits nothing
 * (animation is CSS-driven, not JS-blocking).
 */

type LogoIntroProps = {
  /** When true, the intro has finished and the rest of the page is visible. */
  onComplete?: () => void;
  size?: number;
  variant?: "dark" | "light";
};

const REDUCED = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function LogoIntro({ onComplete, size = 240, variant = "dark" }: LogoIntroProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (REDUCED || !containerRef.current) {
      onComplete?.();
      return;
    }

    const container = containerRef.current;

    // Animate the hero visual wrapper in after the logo settles (~1100ms)
    const timer = setTimeout(() => {
      container.classList.add("logo-intro--done");
      onComplete?.();
    }, 1100);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      ref={containerRef}
      className={`logo-intro ${REDUCED ? "logo-intro--reduced" : ""}`}
      style={{ width: size, aspectRatio: "803 / 298" }}
    >
      <img
        src="/images/the-guys-logo.png"
        alt="The Guys — Marketing Agency"
        width={size}
        height={Math.round(size * 0.371)}
        className={`logo-intro-img logo-intro-img--${variant}`}
        draggable={false}
      />
    </div>
  );
}
