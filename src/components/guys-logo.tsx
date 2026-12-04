"use client";

import * as React from "react";

/**
 * THE GUYS — brand mark (SVG).
 *
 * A high-contrast serif "GUYS" wordmark (Bodoni Moda via --font-display) with:
 *   • A gold separator motif (hairline + centre diamond) beneath the wordmark
 *   • A rounded antique-gold pill badge ("THE GUYS")
 *   • A widely-tracked "MARKETING AGENCY" descriptor
 *
 * Fully scalable and safe to use as a favicon source. Text uses loaded web
 * fonts so it renders crisply at any size without external font files.
 */

type GuysLogoProps = {
  /** Size of the mark (width); height scales proportionally. */
  size?: number;
  /** "dark" (ink for light surfaces) | "light" (cream ink for dark surfaces). */
  variant?: "dark" | "light";
  /** Animation state — reserved for callers; render is always stable. */
  animated?: boolean;
  ariaLabel?: string;
};

const INK = "#1A1A1A";    /* charcoal — ink on light surfaces / pill background */
const BRONZE = "#C88E55"; /* muted bronze / copper gold (accent) */
const CREAM = "#F9F9F9";  /* off-white — ink on dark surfaces */

function GuysLogo({ size = 240, variant = "dark", animated = false, ariaLabel }: GuysLogoProps) {
  const ink = variant === "light" ? CREAM : INK;
  /* Badge: charcoal capsule with bronze "THE GUYS" text (per brand spec). */
  const pillBg = INK;
  const pillText = BRONZE;

  return (
    <svg
      aria-label={ariaLabel ?? "The Guys — Marketing Agency"}
      role="img"
      width={size}
      height={size * 1.25}
      viewBox="0 0 120 150"
      xmlns="http://www.w3.org/2000/svg"
      className={`guys-logo ${animated ? "guys-logo--animated" : ""}`}
    >
      <defs>
        <filter id="guys-shadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#1A1A1A" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Serif wordmark */}
      <text
        x="60"
        y="52"
        textAnchor="middle"
        fill={ink}
        style={{ fontFamily: "var(--font-display)", fontWeight: 600 }}
        fontSize="40"
        letterSpacing="1"
      >
        GUYS
      </text>

      {/* Separator motif: hairline with a centre diamond */}
      <g stroke={BRONZE} strokeWidth="1" fill={BRONZE}>
        <line x1="18" y1="66" x2="52" y2="66" />
        <line x1="68" y1="66" x2="102" y2="66" />
        <polygon points="60,62.5 63.5,66 60,69.5 56.5,66" />
      </g>

      {/* Pill badge */}
      <rect
        x="24"
        y="76"
        width="72"
        height="14"
        rx="7"
        fill={pillBg}
        filter="url(#guys-shadow)"
      />
      <text
        x="60"
        y="83.4"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={pillText}
        style={{ fontFamily: "var(--font-ui)", fontWeight: 600 }}
        fontSize="5.4"
        letterSpacing="1.4"
      >
        THE GUYS
      </text>

      {/* Descriptor */}
      <text
        x="60"
        y="104"
        textAnchor="middle"
        fill={ink}
        style={{ fontFamily: "var(--font-ui)", fontWeight: 500 }}
        fontSize="5"
        letterSpacing="2.2"
      >
        MARKETING AGENCY
      </text>
    </svg>
  );
}

export default GuysLogo;
