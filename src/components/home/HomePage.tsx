import { Link } from 'react-router-dom';
import { cities } from '../../data/cities';

const featuredCities = cities.filter((city) => city.featured).slice(0, 4);

export function HomePage() {
  return (
    <section className="space-y-14">
      <div className="rounded-[20px] border border-sand-deep bg-cream-card p-6 shadow-soft sm:p-10">
        <p className="font-mono uppercase tracking-[0.32em] text-xs text-rust">— ongoing travels</p>
        <h1 className="mt-4 text-4xl font-normal leading-tight text-ink sm:text-[3rem]">
          Wandering, slowly.
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-ink-soft sm:text-xl">
          A travel portfolio for quiet cities, small rituals, and photographs that feel like a page from a diary.
        </p>
        <div className="mt-8 overflow-hidden rounded-3xl bg-sand p-1">
          <div className="relative aspect-[16/9] overflow-hidden rounded-[20px] bg-[#e3d6c5]">
            <img
              src="/images/hero-placeholder.svg"
              alt="Illustration of a travel portfolio hero"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-end p-6">
              <span className="rounded-full bg-cream-card/90 px-4 py-2 text-sm text-ink-muted">
                photo-first travel
              </span>
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-base text-ink-soft">
            I photograph small moments and faraway places, then fold them into a calm, editorial story. Explore the journey or keep scrolling for a few glimpses.
          </p>
          <Link
            href="/journey"
            className="inline-flex items-center justify-center rounded-full bg-terracotta px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#c64a29]"
          >
            Read the journey →
          </Link>
        </div>
      </div>

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="font-mono uppercase tracking-[0.3em] text-xs text-rust">— featured snapshots</p>
          <p className="text-xs uppercase tracking-[0.3em] text-ink-muted">Hover for city</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredCities.map((city) => {
            const photo = city.photos[city.coverPhotoIndex ?? 0];
            return (
              <div
                key={city.slug}
                className="group overflow-hidden rounded-3xl border border-sand-deep bg-cream-card transition hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="relative aspect-[4/5] bg-sand">
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="space-y-1 p-4">
                  <p className="font-serif text-base text-ink">{city.name}</p>
                  <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">{city.countryCode} · {city.year}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </section>
  );
}
