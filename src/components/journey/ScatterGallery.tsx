'use client';

import { useState } from 'react';
import type { SeriesPhoto } from './SeriesSlideshow';

type Props = { photos: SeriesPhoto[]; label?: string };

function seededRand(seed: number): number {
  const x = Math.sin(seed + 1.7) * 10000;
  return x - Math.floor(x);
}

const FLOAT_ANIMS = ['sg-float-a', 'sg-float-b', 'sg-float-c', 'sg-float-d'] as const;

export function ScatterGallery({ photos, label }: Props) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (photos.length === 0) return null;

  const COLS = 4;
  const ROWS = Math.ceil(photos.length / COLS);
  const containerHeight = Math.max(420, ROWS * 260 + 80);

  const items = photos.map((photo, i) => {
    const r = (n: number) => seededRand(i * 11 + n);
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const zoneW = 84 / COLS;
    const zoneH = containerHeight / ROWS;

    return {
      photo,
      left: 8 + col * zoneW + r(1) * zoneW * 0.5,
      top: row * zoneH + r(2) * zoneH * 0.45,
      width: 140 + r(3) * 120,
      rotation: (r(4) - 0.5) * 10,
      animName: FLOAT_ANIMS[Math.floor(r(5) * FLOAT_ANIMS.length)],
      duration: 0.8 + r(6) * 1.4,  // 0.8–2.2s
      delay: -(r(7) * 2),          // stagger by starting mid-cycle
    };
  });

  return (
    <>
      <style>{`
        @keyframes sg-float-a {
          from { transform: translateY(0px); }
          to   { transform: translateY(-16px); }
        }
        @keyframes sg-float-b {
          from { transform: translate(0px, 0px); }
          to   { transform: translate(12px, -12px); }
        }
        @keyframes sg-float-c {
          from { transform: translate(0px, 0px); }
          to   { transform: translate(-10px, -14px); }
        }
        @keyframes sg-float-d {
          from { transform: translate(0px, 0px); }
          to   { transform: translate(8px, 12px); }
        }
      `}</style>

      <div
        className="bg-white py-10"
        style={{ margin: '0 calc(50% - 50vw)', width: '100vw' }}
      >
        {label ? (
          <p className="mb-4 px-8 font-mono text-[10px] uppercase tracking-[0.28em] text-rust">{label}</p>
        ) : null}

        <div className="relative" style={{ height: containerHeight }}>
          {items.map(({ photo, left, top, width, rotation, animName, duration, delay }, i) => {
            const isHovered = hoveredIdx === i;
            return (
              // Outer: position + float animation
              <div
                key={`${photo.src}-${i}`}
                className="absolute cursor-pointer"
                style={{
                  left: `${left}%`,
                  top,
                  width,
                  zIndex: isHovered ? 50 : 1,
                  animationName: animName,
                  animationDuration: `${duration}s`,
                  animationDelay: `${delay}s`,
                  animationTimingFunction: 'ease-in-out',
                  animationIterationCount: 'infinite',
                  animationDirection: 'alternate',
                  animationPlayState: isHovered ? 'paused' : 'running',
                }}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Inner: rotate + scale on hover */}
                <div
                  style={{
                    transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease',
                    transform: `rotate(${rotation}deg) scale(${isHovered ? 1.65 : 1})`,
                    transformOrigin: 'center center',
                    boxShadow: isHovered
                      ? '0 24px 64px rgba(0,0,0,0.18)'
                      : '0 2px 10px rgba(0,0,0,0.07)',
                  }}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="block w-full h-auto"
                    loading="lazy"
                  />
                  {isHovered && (photo.caption || photo.cityName) ? (
                    <div className="absolute bottom-0 left-0 right-0 bg-white/85 px-3 py-2">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                        {photo.caption ?? photo.cityName}
                      </p>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
