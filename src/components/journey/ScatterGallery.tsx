'use client';

import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { SeriesPhoto } from './SeriesSlideshow';

type Props = { photos: SeriesPhoto[]; label?: string };

type ScatterItem = {
  photo: SeriesPhoto;
  left: number;
  top: number;
  width: number;
  rotation: number;
  floatX: number;
  floatY: number;
  duration: number;
  delay: number;
};

function seededRand(seed: number): number {
  const x = Math.sin(seed + 1.7) * 10000;
  return x - Math.floor(x);
}

function buildItems(photos: SeriesPhoto[], containerHeight: number): ScatterItem[] {
  const cols = photos.length <= 3 ? 3 : 4;
  const rows = Math.ceil(photos.length / cols);
  const zoneW = 88 / cols;
  const zoneH = containerHeight / rows;

  return photos.map((photo, i) => {
    const r = (n: number) => seededRand(i * 17 + n);
    const col = i % cols;
    const row = Math.floor(i / cols);
    const isHero = i % 7 === 0;

    return {
      photo,
      left: 5 + col * zoneW + r(1) * zoneW * 0.52,
      top: 60 + row * zoneH + r(2) * zoneH * 0.38,
      width: isHero ? 260 + r(3) * 120 : 150 + r(3) * 130,
      rotation: (r(4) - 0.5) * 12,
      floatX: (r(5) - 0.5) * 58,
      floatY: -24 - r(6) * 46,
      duration: 2.8 + r(7) * 2.4,
      delay: -(r(8) * 2.8),
    };
  });
}

export function ScatterGallery({ photos, label }: Props) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const { scrollYProgress } = useScroll();
  const canvasY = useTransform(scrollYProgress, [0, 1], [72, -132]);

  const rows = Math.ceil(photos.length / 4);
  const containerHeight = Math.max(620, rows * 330 + 220);
  const items = buildItems(photos, containerHeight);
  const selected = selectedIdx === null ? null : photos[selectedIdx];

  const openPreview = (index: number) => setSelectedIdx(index);
  const closePreview = () => setSelectedIdx(null);

  useEffect(() => {
    if (selectedIdx === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreview();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIdx]);

  if (photos.length === 0) return null;

  return (
    <>
      <style>{`
        .scatter-editorial-card {
          filter: saturate(0.96) contrast(1.02);
          will-change: transform;
          transition: box-shadow 0.32s ease, filter 0.32s ease;
        }

        @media (max-width: 720px) {
          .scatter-editorial-canvas {
            min-height: ${Math.max(photos.length * 220, 760)}px;
          }

          .scatter-editorial-card {
            width: min(58vw, 260px) !important;
          }
        }
      `}</style>

      <section
        className="relative overflow-hidden bg-white text-[#111]"
        style={{ margin: '0 calc(50% - 50vw)', width: '100vw' }}
      >
        <div className="px-6 pb-8 pt-14 sm:px-10 lg:px-16">
          <div className="flex items-end justify-between gap-6">
            <div>
              {label ? (
                <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-black/35">{label}</p>
              ) : null}
              <h2 className="mt-3 max-w-xl font-serif text-3xl font-normal leading-none text-black sm:text-5xl">
                Mood board
              </h2>
            </div>
            <p className="hidden max-w-xs text-right font-mono text-[10px] uppercase leading-5 tracking-[0.24em] text-black/35 sm:block">
              Drag, hover, open
            </p>
          </div>
        </div>

        <motion.div
          className="scatter-editorial-canvas relative"
          style={{ height: containerHeight, y: canvasY }}
        >
          {items.map(({ photo, left, top, width, rotation, floatX, floatY, duration, delay }, index) => {
            const isHovered = hoveredIdx === index;

            return (
              <motion.button
                key={`${photo.src}-${index}`}
                type="button"
                drag
                dragMomentum
                dragElastic={0.18}
                onClick={() => openPreview(index)}
                onMouseEnter={() => setHoveredIdx(index)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="scatter-editorial-card absolute block cursor-grab touch-none bg-white p-2 text-left outline-none active:cursor-grabbing sm:p-3"
                initial={{ opacity: 0, y: 34, rotate: rotation - 3 }}
                whileInView={{ opacity: 1, y: 0, rotate: rotation }}
                animate={{
                  x: [0, floatX, 0],
                  y: [0, floatY, 0],
                }}
                whileHover={{
                  scale: 1.24,
                  rotate: rotation * 0.18,
                  y: -18,
                  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                }}
                whileTap={{ scale: 0.98 }}
                viewport={{ once: true, amount: 0.18 }}
                transition={{
                  opacity: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                  rotate: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                  y: {
                    duration,
                    delay,
                    ease: [0.45, 0, 0.55, 1],
                    repeat: Infinity,
                    repeatType: 'mirror',
                  },
                  x: {
                    duration: duration + 0.7,
                    delay,
                    ease: [0.45, 0, 0.55, 1],
                    repeat: Infinity,
                    repeatType: 'mirror',
                  },
                }}
                style={{
                  left: `${left}%`,
                  top,
                  width,
                  zIndex: isHovered ? 40 : 2 + (index % 8),
                  boxShadow: isHovered
                    ? '0 38px 110px rgba(0,0,0,0.28)'
                    : '0 12px 42px rgba(0,0,0,0.10)',
                  filter: isHovered ? 'saturate(1.08) contrast(1.05)' : undefined,
                }}
                aria-label={`Open ${photo.caption ?? photo.cityName} preview`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className="block h-auto w-full select-none"
                  loading="lazy"
                  draggable={false}
                />
                <div className="mt-2 flex items-center justify-between gap-4">
                  <p className="truncate font-mono text-[9px] uppercase tracking-[0.2em] text-black/40">
                    {photo.caption ?? photo.cityName}
                  </p>
                  <span className="font-mono text-[9px] text-black/25">{String(index + 1).padStart(2, '0')}</span>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </section>

      <AnimatePresence>
        {selected ? (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-white/95 px-5 py-8 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={closePreview}
          >
            <button
              type="button"
              onClick={closePreview}
              className="absolute right-6 top-6 font-mono text-[10px] uppercase tracking-[0.28em] text-black/45 transition hover:text-black"
            >
              Close
            </button>

            <motion.div
              className="w-fit max-w-full"
              initial={{ scale: 0.94, y: 28, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.96, y: 18, opacity: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <img
                src={selected.src}
                alt={selected.alt}
                className="mx-auto max-h-[76vh] w-auto max-w-full object-contain"
                style={{ boxShadow: '0 32px 100px rgba(0,0,0,0.18)' }}
                onClick={(event) => event.stopPropagation()}
              />
              {(selected.caption || selected.story || selected.cityName) ? (
                <div className="mx-auto mt-6 max-w-2xl space-y-2 text-center">
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-black/35">
                    {selected.cityName}
                  </p>
                  {selected.caption ? (
                    <p className="font-serif text-xl italic leading-7 text-black">{selected.caption}</p>
                  ) : null}
                  {selected.story ? (
                    <p className="text-sm leading-7 text-black/55">{selected.story}</p>
                  ) : null}
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
