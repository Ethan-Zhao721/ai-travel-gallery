'use client';

import { useState } from 'react';
import { SeriesPhoto, SeriesSlideshow } from './SeriesSlideshow';

type Props = {
  photos: SeriesPhoto[];
  label?: string;
};

export function PhotoStack({ photos, label }: Props) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const depth = Math.min(photos.length, 3);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        className="cursor-pointer outline-none"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setOpen(true); }}
      >
        {/* Stack */}
        <div className="relative pb-6 pr-6">
          {/* Card 3 — furthest back */}
          {depth >= 3 ? (
            <div
              className="absolute inset-0 z-10 overflow-hidden transition-transform duration-300 ease-out"
              style={{
                transform: `translate(${hovered ? 20 : 14}px, ${hovered ? 18 : 12}px) rotate(${hovered ? 4.5 : 3.5}deg)`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
              }}
            >
              <img
                src={photos[2].src}
                alt=""
                aria-hidden
                className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.60)' }}
              />
            </div>
          ) : null}

          {/* Card 2 — middle */}
          {depth >= 2 ? (
            <div
              className="absolute inset-0 z-20 overflow-hidden transition-transform duration-300 ease-out"
              style={{
                transform: `translate(${hovered ? 11 : 8}px, ${hovered ? 10 : 7}px) rotate(${hovered ? 2.5 : 1.8}deg)`,
                boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              }}
            >
              <img
                src={photos[1].src}
                alt=""
                aria-hidden
                className="w-full h-full object-cover"
                style={{ filter: 'brightness(0.78)' }}
              />
            </div>
          ) : null}

          {/* Card 1 — top (sets the bounding box; aspect-[4/3] makes all cards uniform) */}
          <div
            className="relative z-30 aspect-[4/3] overflow-hidden transition-transform duration-300 ease-out"
            style={{
              transform: `rotate(-1deg)${hovered ? ' translateY(-3px)' : ''}`,
              boxShadow: hovered
                ? '0 14px 40px rgba(0,0,0,0.20)'
                : '0 8px 28px rgba(0,0,0,0.14)',
            }}
          >
            <img src={photos[0].src} alt={photos[0].alt} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Label */}
        <div className="mt-1 flex items-baseline gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            {label ?? photos[0].cityName}
          </p>
          {photos.length > 1 ? (
            <span className="font-mono text-[10px] text-rust">
              {photos.length} photos · tap to open
            </span>
          ) : null}
        </div>
      </div>

      <SeriesSlideshow photos={photos} open={open} onClose={() => setOpen(false)} />
    </>
  );
}
