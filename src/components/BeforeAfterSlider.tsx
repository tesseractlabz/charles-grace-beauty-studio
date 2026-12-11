"use client";

import { useState } from "react";

export function BeforeAfterSlider({
  beforeUrl,
  afterUrl,
  title,
  caption,
}: {
  beforeUrl: string;
  afterUrl: string;
  title: string;
  caption?: string;
}) {
  const [position, setPosition] = useState(50);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative w-full h-80 sm:h-96 overflow-hidden rounded-sm border border-outline-variant bg-surface-container-low select-none">
        {/* After image (full background) */}
        <img
          src={afterUrl}
          alt={`${title} — After`}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Before image (clipped cleanly without stretching) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt={`${title} — Before`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover"
          />
        </div>

        {/* Labels */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-sm bg-deep-burgundy/85 text-warm-ivory font-label text-label-sm uppercase tracking-wider">
          Before
        </span>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-sm bg-champagne-gold text-on-accent font-label text-label-sm uppercase tracking-wider">
          After
        </span>

        {/* Divider Line & Handle */}
        <div
          className="absolute inset-y-0 w-0.5 bg-champagne-gold pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-deep-burgundy border-2 border-champagne-gold text-warm-ivory flex items-center justify-center shadow-md text-xs font-label">
            ⇄
          </div>
        </div>

        {/* Accessible Range Input */}
        <input
          type="range"
          min={5}
          max={95}
          value={position}
          aria-label={`Compare before and after for ${title}`}
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="font-headline text-headline-md text-deep-burgundy">
          {title}
        </span>
        <span className="font-label text-label-sm text-on-surface-variant uppercase">
          Drag to compare
        </span>
      </div>
      {caption && (
        <p className="font-body text-body-sm text-on-surface-variant">
          {caption}
        </p>
      )}
    </div>
  );
}
