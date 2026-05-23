'use client';

import { useState } from 'react';
import type { SeriesPhoto } from './SeriesSlideshow';

type Props = { photos: SeriesPhoto[] };

// 4 rows: each shifts the photo set by a different amount, alternates direction, different speed
const ROW_CONFIG = [
  { shift: 0,     reverse: false, speedMult: 1.00 },
  { shift: 0.25,  reverse: true,  speedMult: 1.30 },
  { shift: 0.50,  reverse: false, speedMult: 1.15 },
  { shift: 0.75,  reverse: true,  speedMult: 0.85 },
] as const;

function shiftPhotos(photos: SeriesPhoto[], fraction: number): SeriesPhoto[] {
  const offset = Math.round(photos.length * fraction);
  return [...photos.slice(offset), ...photos.slice(0, offset)];
}

export function DriftGallery({ photos }: Props) {
  const [paused, setPaused] = useState(false);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  if (photos.length === 0) return null;

  // Triple each strip for a seamless loop — animation moves exactly -33.333%
  const makeStrip = (fraction: number) => {
    const base = shiftPhotos(photos, fraction);
    return [...base, ...base, ...base];
  };

  const baseDuration = Math.max(30, photos.length * 8);

  const renderStrip = (rowIdx: number) => {
    const { shift, reverse, speedMult } = ROW_CONFIG[rowIdx];
    const items = makeStrip(shift);
    const duration = baseDuration * speedMult;

    return (
      <div
        key={rowIdx}
        className="flex items-stretch gap-3"
        style={{
          animation: `${reverse ? 'drift-rev' : 'drift-fwd'} ${duration}s linear infinite`,
          animationPlayState: paused ? 'paused' : 'running',
          willChange: 'transform',
          width: 'max-content',
        }}
      >
        {items.map((photo, i) => {
          const key = `r${rowIdx}-${i}`;
          const isHovered = hoveredKey === key;

          return (
            <div
              key={key}
              className="relative shrink-0 cursor-pointer overflow-hidden"
              style={{
                // 5 photos visible per row: (100vw - 4 gaps of 12px) / 5
                width: 'calc(20vw - 10px)',
                transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease, z-index 0s',
                transform: isHovered ? 'scale(1.45)' : 'scale(1)',
                zIndex: isHovered ? 30 : 1,
                boxShadow: isHovered ? '0 20px 55px rgba(0,0,0,0.18)' : 'none',
              }}
              onMouseEnter={() => { setPaused(true); setHoveredKey(key); }}
              onMouseLeave={() => { setPaused(false); setHoveredKey(null); }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                className="block w-full h-auto"
                loading="lazy"
              />
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <>
      <style>{`
        @keyframes drift-fwd {
          from { transform: translateX(0); }
          to   { transform: translateX(-33.333%); }
        }
        @keyframes drift-rev {
          from { transform: translateX(-33.333%); }
          to   { transform: translateX(0); }
        }
      `}</style>

      <div
        className="bg-white py-16"
        style={{ margin: '0 calc(50% - 50vw)', width: '100vw' }}
      >
        <div className="overflow-x-hidden space-y-3 py-8">
          {[0, 1, 2, 3].map(renderStrip)}
        </div>
      </div>
    </>
  );
}
