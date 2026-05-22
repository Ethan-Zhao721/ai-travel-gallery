'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { City } from '../../types';
import { modeForCity } from '../../lib/modeForCity';

type CityModalProps = {
  city: City | null;
  open: boolean;
  onClose: () => void;
};

export function CityModal({ city, open, onClose }: CityModalProps) {
  useEffect(() => {
    if (!open) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!city) {
    return null;
  }

  const mode = modeForCity(city);
  const galleryPhotos = city.photos;
  const storyPhotos = city.photos.filter((photo) => photo.story);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(74,27,12,0.35)] px-4 py-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-[28px] bg-cream-bg text-ink shadow-soft"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-sand-deep px-5 py-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-rust">
                {city.countryCode} · {city.year}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="text-ink-muted transition hover:text-ink"
                aria-label="Close city modal"
              >
                ✕
              </button>
            </div>
            <div className="max-h-[82vh] overflow-y-auto px-5 pb-6 pt-5 sm:px-7">
              <div className="space-y-4">
                {city.tagline ? (
                  <p className="font-serif italic text-[13px] text-rust">{city.tagline}</p>
                ) : null}
                <h2 className="text-3xl font-normal leading-tight text-ink">{city.name}</h2>
                {city.overview ? (
                  <p className="max-w-2xl text-sm leading-7 text-ink-soft">{city.overview}</p>
                ) : null}
              </div>

              {(mode === 'gallery' || mode === 'full') && (
                <section className="mt-8 space-y-4">
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-ink-muted">
                    <span>— the gallery · {galleryPhotos.length} photos</span>
                    <span className="italic">scroll →</span>
                  </div>
                  <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                    {galleryPhotos.map((photo) => (
                      <div
                        key={photo.src}
                        className="inline-flex h-[220px] w-auto shrink-0 overflow-hidden rounded-3xl bg-sand sm:h-[220px] md:h-[220px]"
                        style={{ width: `${(photo.width / photo.height) * 220}px` }}
                      >
                        <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover" />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {mode === 'full' && storyPhotos.length > 0 && (
                <div className="mt-8 text-center text-xs uppercase tracking-[0.3em] text-ink-muted">
                  — behind a few of them —
                </div>
              )}

              {(mode === 'stories' || mode === 'full') && storyPhotos.length > 0 && (
                <div className="mt-8 space-y-8">
                  {storyPhotos.map((photo, index) => {
                    const isPortrait = photo.width / photo.height < 1;
                    const isReverse = isPortrait && index % 2 === 1;

                    if (isPortrait) {
                      return (
                        <div
                          key={photo.src}
                          className={`grid gap-4 lg:grid-cols-2 ${isReverse ? 'lg:grid-flow-col-dense' : ''}`}
                        >
                          <div className="order-1 overflow-hidden rounded-3xl bg-sand lg:order-none">
                            <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover" />
                          </div>
                          <div className="flex flex-col justify-start gap-3 text-ink">
                            <p className="font-serif text-sm leading-7 italic">{photo.story}</p>
                            {photo.caption ? (
                              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                                {photo.caption}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div key={photo.src} className="space-y-4">
                        <div className="overflow-hidden rounded-3xl bg-sand">
                          <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover" />
                        </div>
                        <p className="font-serif text-sm leading-7 italic text-ink">{photo.story}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-8 border-t border-dashed border-sand-deep pt-5 text-center text-sm italic text-ink-muted">
                — end of chapter —
              </div>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
