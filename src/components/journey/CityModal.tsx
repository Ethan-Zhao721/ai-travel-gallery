'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { City } from '../../types';
import { getUploadedPhotosForCity, UploadedPhoto } from '../../lib/uploadedPhotos';
import { modeForCity } from '../../lib/modeForCity';

type CityModalProps = {
  city: City | null;
  open: boolean;
  onClose: () => void;
};

export function CityModal({ city, open, onClose }: CityModalProps) {
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);
  const [uploadedPhotos, setUploadedPhotos] = useState<UploadedPhoto[]>([]);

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

  useEffect(() => {
    setSelectedPhotoIndex(0);
  }, [city]);

  useEffect(() => {
    let mounted = true;

    if (!city) {
      setUploadedPhotos([]);
      return () => {
        mounted = false;
      };
    }

    getUploadedPhotosForCity(city.slug).then((list) => {
      if (mounted) setUploadedPhotos(list);
    });

    return () => {
      mounted = false;
    };
  }, [city]);

  if (!city) {
    return null;
  }

  const mode = modeForCity(city);

  const galleryPhotos = [...uploadedPhotos, ...city.photos];
  const storyPhotos = galleryPhotos.filter((photo) => photo.story);

  const selectedPhoto = galleryPhotos[selectedPhotoIndex] ?? galleryPhotos[0];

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
                <section className="mt-8 space-y-6">
                  <div className="flex items-center justify-between text-xs uppercase tracking-[0.3em] text-ink-muted">
                    <span>— the gallery · {galleryPhotos.length} photos</span>
                    <span className="italic">tap a photo to expand</span>
                  </div>

                  <div className="overflow-hidden rounded-[28px] bg-sand">
                    <img
                      src={selectedPhoto.src}
                      alt={selectedPhoto.alt}
                      className="h-[320px] w-full object-cover sm:h-[420px]"
                    />
                  </div>

                  <div className="space-y-2 text-sm leading-7 text-ink-soft">
                    {selectedPhoto.caption ? (
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                        {selectedPhoto.caption}
                      </p>
                    ) : null}
                    {selectedPhoto.story ? (
                      <p className="font-serif italic">{selectedPhoto.story}</p>
                    ) : null}
                  </div>

                  <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                    {galleryPhotos.map((photo, index) => {
                      const thumbWidth = photo.width && photo.height ? `${(photo.width / photo.height) * 110}px` : '110px';
                      return (
                        <button
                          key={photo.src}
                          type="button"
                          onClick={() => setSelectedPhotoIndex(index)}
                          className={`inline-flex h-[110px] w-auto shrink-0 overflow-hidden rounded-3xl border transition duration-200 focus:outline-none ${
                            selectedPhotoIndex === index ? 'border-ink shadow-soft' : 'border-transparent'
                          }`}
                          style={{ width: thumbWidth }}
                        >
                          <img src={photo.src} alt={photo.alt} className="h-full w-full object-cover" />
                        </button>
                      );
                    })}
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
                    const isPortrait = photo.width && photo.height ? photo.width / photo.height < 1 : false;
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
