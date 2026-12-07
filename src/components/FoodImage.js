"use client";

import { useState } from "react";
import { UtensilsCrossed } from "lucide-react";

// Displays a food image from a direct URL, or a clean fallback if empty/broken
export default function FoodImage({ src, alt, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const trimmedSrc = typeof src === "string" ? src.trim() : "";
  const showFallback = !trimmedSrc || failedSrc === trimmedSrc;

  if (showFallback) {
    return (
      <div
        className={`flex items-center justify-center bg-[#F5EFE6] text-[#B4532A]/70 ${className}`}
        aria-label={alt || "Food placeholder"}
      >
        <UtensilsCrossed className="h-8 w-8" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={trimmedSrc}
      alt={alt || "Food item"}
      onError={() => setFailedSrc(trimmedSrc)}
      className={className}
    />
  );
}
