'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';

export type SeriesPhoto = {
  src: string;
  alt: string;
  caption?: string;
  story?: string;
  cityName: string;
};

type Props = {
  photos: SeriesPhoto[];
  open: boolean;
  onClose: () => void;
};

const slideVariants = {
  enter: (dir: number) => ({ x: dir * 80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir * -80, opacity: 0 }),
};

export function SeriesSlideshow({ photos, open, onClose }: Props) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const goTo = useCallback((next: number, dir: number) => {
    setDirection(dir);
    setIndex(next);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const next = useCallback(() => goTo((index + 1) % photos.length, 1), [goTo, index, photos.length]);
  const prev = useCallback(() => goTo((index - 1 + photos.length) % photos.length, -1), [goTo, index, photos.length]);

  useEffect(() => {
    if (!open) { setIndex(0); return; }
    if (paused || photos.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % photos.length);
    }, 2000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [open, paused, photos.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, next, onClose, prev]);

  const photo = photos[index];
  if (!photo) return null;

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,8,4,0.92)] px-6 py-10"
          onClick={onClose}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="relative w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Photo */}
            <div className="relative overflow-hidden">
              <AnimatePresence custom={direction} mode="wait">
                <motion.img
                  key={index}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.32, ease: 'easeInOut' }}
                  src={photo.src}
                  alt={photo.alt}
                  className="w-full"
                  style={{ boxShadow: '0 24px 80px rgba(0,0,0,0.55)' }}
                />
              </AnimatePresence>
            </div>

            {/* Caption */}
            {(photo.caption || photo.story) ? (
              <div className="mt-5 space-y-1 text-center">
                {photo.caption ? (
                  <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/50">
                    {photo.caption}
                  </p>
                ) : null}
                {photo.story ? (
                  <p className="font-serif italic text-sm text-white/75">{photo.story}</p>
                ) : null}
              </div>
            ) : null}

            {/* Arrow buttons */}
            {photos.length > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); prev(); }}
                  className="absolute -left-14 top-1/2 -translate-y-1/2 text-2xl text-white/40 transition hover:text-white"
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); next(); }}
                  className="absolute -right-14 top-1/2 -translate-y-1/2 text-2xl text-white/40 transition hover:text-white"
                >
                  →
                </button>
              </>
            ) : null}

            {/* Dots */}
            {photos.length > 1 ? (
              <div className="mt-6 flex justify-center gap-2">
                {photos.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={(e) => { e.stopPropagation(); goTo(i, i > index ? 1 : -1); }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === index ? 'w-6 bg-white' : 'w-1.5 bg-white/25'
                    }`}
                  />
                ))}
              </div>
            ) : null}

            {/* Auto-advance progress bar */}
            {photos.length > 1 && !paused ? (
              <motion.div
                key={`progress-${index}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 2, ease: 'linear' }}
                className="mt-4 h-px origin-left bg-white/20"
              />
            ) : null}

            {/* Close hint */}
            <p className="mt-6 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-white/25">
              esc to close
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
