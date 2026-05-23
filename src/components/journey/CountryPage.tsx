import { Link, Navigate, useParams } from 'react-router-dom';
import { cities } from '../../data/cities';
import { getVisitedCountryBySlug, normalizeCountryName } from '../../lib/countryRoutes';

export function CountryPage() {
  const { countrySlug = '' } = useParams();
  const country = getVisitedCountryBySlug(countrySlug);

  if (!country || country.places.length === 0) {
    return <Navigate to="/journey" replace />;
  }

  const visitedCityNames = new Set(country.places.map((place) => place.name.toLowerCase()));
  const normalizedCountryName = normalizeCountryName(country.name);
  const storyCities = cities.filter(
    (city) => normalizeCountryName(city.country) === normalizedCountryName && visitedCityNames.has(city.name.toLowerCase())
  );
  const galleryPhotos = storyCities.flatMap((city) =>
    city.photos.map((photo) => ({
      ...photo,
      cityName: city.name,
    }))
  );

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

      <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <section className="rounded-[20px] border border-sand-deep bg-sand p-5 sm:p-6">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-ink-muted">Visited cities</p>
          <ul className="mt-5 space-y-3">
            {country.places.map((place) => (
              <li key={`${country.name}-${place.name}`} className="flex items-center justify-between border-b border-sand-deep pb-2 text-ink-soft last:border-b-0">
                <span className="text-lg text-ink">{place.name}</span>
                {place.starred ? <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-rust">starred</span> : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-[20px] border border-sand-deep bg-cream-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-ink-muted">Photo gallery</p>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">{galleryPhotos.length} photos</span>
          </div>

          {galleryPhotos.length > 0 ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {galleryPhotos.map((photo) => (
                <figure key={`${photo.cityName}-${photo.src}`} className="overflow-hidden rounded-lg border border-sand-deep bg-sand">
                  <img src={photo.src} alt={photo.alt} className="h-44 w-full object-cover" loading="lazy" />
                  <figcaption className="px-3 py-3">
                    <p className="text-sm text-ink">{photo.cityName}</p>
                    {photo.caption ? <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">{photo.caption}</p> : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="mt-5 rounded-lg border border-dashed border-sand-deep bg-sand px-4 py-10 text-center text-sm text-ink-muted">
              Photos for these cities can be added later.
            </div>
          )}
        </section>
      </div>
    </section>
  );
}
