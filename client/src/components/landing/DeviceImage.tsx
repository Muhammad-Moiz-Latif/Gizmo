import { useState } from "react";

interface DeviceImageProps {
  src?: string;
  alt: string;
  /** Used for the fallback tile when the photo is missing or fails to load. */
  label: string;
  className?: string;
  /** Load immediately instead of lazily (above-the-fold images). */
  eager?: boolean;
  /** Tone of the fallback tile; the default suits light grounds. */
  fallbackClassName?: string;
}

/**
 * A product photo with a designed failure state. Several catalogue photos are hosted on
 * third-party CDNs and can disappear; a broken-image icon never reaches the shopper.
 */
export function DeviceImage({
  src,
  alt,
  label,
  className = "",
  eager = false,
  fallbackClassName = "bg-black/[0.05] text-black/25",
}: DeviceImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center font-display text-2xl font-semibold tracking-[-0.04em] ${fallbackClassName} ${className}`}
      >
        {label.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
