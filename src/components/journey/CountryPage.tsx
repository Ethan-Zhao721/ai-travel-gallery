import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { cities } from '../../data/cities';
import cityStyles from '../../data/cityStyles.json';
import { getVisitedCountryBySlug, normalizeCountryName } from '../../lib/countryRoutes';
import { getUploadedPhotosForCity, UploadedPhoto } from '../../lib/uploadedPhotos';
import { PhotoStack } from './PhotoStack';
import { ScatterGallery } from './ScatterGallery';
import type { SeriesPhoto } from './SeriesSlideshow';

function cityStyle(cityName: string): string {
  const slug = cityName.toLowerCase().replace(/\s+/g, '-');
  return (cityStyles as Record<string, string>)[slug] ?? 'organic';
}

export function CountryPage() {
  const { countrySlug = '' } = useParams();
  const country = getVisitedCountryBySlug(countrySlug);
  const [uploadsByCity, setUploadsByCity] = useState<Record<string, UploadedPhoto[]>>({});
  const [selectedPlace, setSelectedPlace] = useState<string | null>(null);

  useEffect(() => {
    if (!country) return;
    Promise.all(
      country.places.map(async (place) => {
        const slug = place.name.toLowerCase().replace(/\s+/g, '-');
        const photos = await getUploadedPhotosForCity(slug);
        return [place.name, photos] as [string, UploadedPhoto[]];
      })
    ).then((entries) => setUploadsByCity(Object.fromEntries(entries)));
  }, [country]);

  if (!country || country.places.length === 0) {
    return <Navigate to="/journey" replace />;
  }

  const visitedCityNames = new Set(country.places.map((place) => place.name.toLowerCase()));
  const normalizedCountryName = normalizeCountryName(country.name);
  const storyCities = cities.filter(
    (city) => normalizeCountryName(city.country) === normalizedCountryName && visitedCityNames.has(city.name.toLowerCase())
  );
  const staticPhotos = storyCities.flatMap((city) =>
    city.photos.map((photo) => ({ ...photo, cityName: city.name }))
  );
  const uploadedPhotos = country.places.flatMap((place) =>
    (uploadsByCity[place.name] ?? []).map((photo) => ({
      src: photo.src,
      alt: photo.alt ?? place.name,
      caption: photo.caption,
      story: photo.story,
      width: photo.width ?? 0,
      height: photo.height ?? 0,
      cityName: place.name,
    }))
  );
  const galleryPhotos = [...uploadedPhotos, ...staticPhotos];
  const visiblePhotos = selectedPlace ? galleryPhotos.filter((p) => p.cityName === selectedPlace) : galleryPhotos;

  // Group photos by city, then build display items based on city-level style from cityStyles.json
  type StackItem   = { type: 'stack';   cityName: string; photos: SeriesPhoto[] };
  type ScatterItem = { type: 'scatter'; cityName: string; photos: SeriesPhoto[] };
  type OrganicItem = { type: 'organic'; photo: typeof visiblePhotos[0] };
  type DisplayItem = StackItem | ScatterItem | OrganicItem;

  const displayItems: DisplayItem[] = [];
  const cityGroupMap = new Map<string, SeriesPhoto[]>();

  for (const photo of visiblePhotos) {
    const style = cityStyle(photo.cityName);
    if (style === 'stack' || style === 'scatter') {
      if (!cityGroupMap.has(photo.cityName)) {
        const arr: SeriesPhoto[] = [];
        cityGroupMap.set(photo.cityName, arr);
        displayItems.push({ type: style, cityName: photo.cityName, photos: arr });
      }
      cityGroupMap.get(photo.cityName)!.push(photo);
    } else {
      displayItems.push({ type: 'organic', photo });
    }
  }

  return (
    <section className="space-y-8">
      <Link to="/journey" className="font-mono text-xs uppercase tracking-[0.24em] text-rust transition hover:text-ink">
        ← Back to journey
      </Link>

      <div className="rounded-[20px] border border-sand-deep bg-cream-card p-6 sm:p-10">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-rust">— Country journal</p>
        <div className="mt-5 space-y-3">
          <h1 className="text-4xl font-normal leading-tight text-ink sm:text-5xl">{normalizedCountryName}</h1>
          <p className="max-w-2xl text-base leading-8 text-ink-soft">
            {country.places.length} visited cities · {galleryPhotos.length} gallery photos
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedPlace(null)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${selectedPlace === null ? 'bg-terracotta text-white' : 'bg-sand text-ink-soft hover:text-ink'}`}
        >
          All
        </button>
        {country.places.map((place) => {
          const isActive = selectedPlace === place.name;
          return (
            <button
              key={place.name}
              type="button"
              onClick={() => setSelectedPlace(isActive ? null : place.name)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${isActive ? 'bg-terracotta text-white' : 'bg-sand text-ink-soft hover:text-ink'}`}
            >
              {place.name}{place.starred ? ' ★' : ''}
            </button>
          );
        })}
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-ink-muted">
            {selectedPlace ?? 'All cities'}
          </p>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">{visiblePhotos.length} photos</span>
        </div>

        {displayItems.length > 0 ? (
          <div className="py-4">
            {displayItems.map((item, index) => {
              const patterns = [
                { side: 'left',  width: '54%', mb: 'mb-16' },
                { side: 'right', width: '48%', mb: 'mb-12' },
                { side: 'left',  width: '60%', mb: 'mb-20' },
                { side: 'right', width: '44%', mb: 'mb-14' },
                { side: 'full',  width: '68%', mb: 'mb-20' },
              ] as const;
              const p = patterns[index % patterns.length];
              const isFull = p.side === 'full';
              const isRight = p.side === 'right';
              const key = item.type === 'organic' ? `organic-${item.photo.src}` : `${item.type}-${item.cityName}`;

              if (item.type === 'scatter') {
                return (
                  <div key={`scatter-${item.cityName}`} className={p.mb}>
                    <ScatterGallery photos={item.photos} label={item.cityName} />
                  </div>
                );
              }

              if (item.type === 'stack') {
                if (isFull) {
                  return (
                    <div key={key} className={`${p.mb} flex justify-center`}>
                      <div style={{ width: p.width }}>
                        <PhotoStack photos={item.photos} label={item.cityName} />
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={key} className={`${p.mb} flex items-start gap-10 ${isRight ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div style={{ width: p.width, flexShrink: 0 }}>
                      <PhotoStack photos={item.photos} label={item.cityName} />
                    </div>
                    <div className={`flex-1 pt-8 space-y-2 ${isRight ? 'text-right' : ''}`}>
                      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-rust">{item.cityName}</p>
                      {item.photos[0].caption ? <p className="font-serif italic text-base leading-7 text-ink">{item.photos[0].caption}</p> : null}
                      {item.photos[0].story ? <p className="text-sm leading-7 text-ink-soft">{item.photos[0].story}</p> : null}
                      {!item.photos[0].caption && !item.photos[0].story ? <p className="font-serif italic text-sm text-ink-muted">—</p> : null}
                    </div>
                  </div>
                );
              }

              // Organic individual photo
              const photo = item.photo;
              if (isFull) {
                return (
                  <div key={key} className={`${p.mb} flex justify-center`}>
                    <div style={{ width: p.width }}>
                      <img src={photo.src} alt={photo.alt} className="w-full" style={{ transform: 'rotate(0.5deg)', boxShadow: '0 10px 40px rgba(0,0,0,0.13)' }} loading="lazy" />
                      {(photo.caption || photo.story) ? (
                        <div className="mt-3 space-y-1 pl-1">
                          {photo.caption ? <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">{photo.caption}</p> : null}
                          {photo.story ? <p className="font-serif italic text-sm text-ink-soft">{photo.story}</p> : null}
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              }
              return (
                <div key={key} className={`${p.mb} flex items-start gap-8 ${isRight ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div style={{ width: p.width, flexShrink: 0 }}>
                    <img src={photo.src} alt={photo.alt} className="w-full" style={{ transform: `rotate(${isRight ? '1.5deg' : '-1deg'})`, boxShadow: '0 6px 28px rgba(0,0,0,0.10)' }} loading="lazy" />
                  </div>
                  <div className={`flex-1 space-y-2 pt-6 ${isRight ? 'text-right' : ''}`}>
                    <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-rust">{photo.cityName}</p>
                    {photo.caption ? <p className="font-serif italic text-base leading-7 text-ink">{photo.caption}</p> : null}
                    {photo.story ? <p className="text-sm leading-7 text-ink-soft">{photo.story}</p> : null}
                    {!photo.caption && !photo.story ? <p className="font-serif italic text-sm text-ink-muted">—</p> : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[20px] border border-dashed border-sand-deep bg-sand px-4 py-16 text-center text-sm text-ink-muted">
            No photos yet for {selectedPlace ?? 'this country'}.
          </div>
        )}
      </section>
    </section>
  );
}
