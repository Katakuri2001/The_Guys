"use client";

import { useState } from "react";

interface CampaignImageProps {
  src?: string;
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

/**
 * CampaignImage renders an optimized image with a tasteful CSS-based fallback.
 * When no src is provided (or the image fails to load), it renders an abstract
 * campaign composition using the brand palette — no fake stock photos, no
 * AI-looking decorative blobs.
 */
export function CampaignImage({
  src,
  alt,
  className = "",
  width,
  height,
  priority = false,
}: CampaignImageProps) {
  const [loaded, setLoaded] = useState(!!src);
  const [error, setError] = useState(false);

  return (
    <div
      className={`campaign-image-wrapper ${className}`}
      style={{
        width,
        height,
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(ellipse 60% 40% at 50% 30%, rgba(200, 142, 85, 0.2), transparent 60%), var(--color-paper-soft)",
      }}
    >
      {src && !error && (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          className={`campaign-image ${loaded ? "loaded" : ""}`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: loaded ? 1 : 0,
            transition: "opacity 600ms ease-out",
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
        />
      )}
      {!src || error ? (
        <div className="campaign-fallback">
          <div className="campaign-shape shape-1" />
          <div className="campaign-shape shape-2" />
          <div className="campaign-shape shape-3" />
          <div className="campaign-shape shape-4" />
          <div className="campaign-shape shape-5" />
        </div>
      ) : null}
    </div>
  );
}