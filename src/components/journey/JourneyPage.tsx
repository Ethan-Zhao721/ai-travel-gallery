'use client';

import { useEffect, useMemo, useState } from 'react';
import { cities } from '../../data/cities';
import { computeStats } from '../../lib/computeStats';
import { groupForLedger } from '../../lib/groupForLedger';
import { CityModal } from './CityModal';
import { FeaturedGrid } from './FeaturedGrid';
import { FootprintMap } from './FootprintMap';

export function JourneyPage() {
  const [activeCitySlug, setActiveCitySlug] = useState<string | null>(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);

  const stats = useMemo(() => computeStats(cities), []);
  const ledgerGroups = useMemo(() => groupForLedger(cities), []);
  const activeCity = activeCitySlug ? cities.find((city) => city.slug === activeCitySlug) ?? null : null;

  useEffect(() => {
    if (activeCitySlug) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [activeCitySlug]);

  const cnCount = cities.filter((city) => city.countryCode === 'CN').length;
  const usCount = cities.filter((city) => city.countryCode === 'US').length;
  const intlCount = cities.length - cnCount - usCount;

  return (
    <section className="space-y-10">
      <div className="space-y-6 rounded-[20px] border border-sand-deep bg-cream-card p-6 sm:p-10">
        <p className="font-mono uppercase tracking-[0.28em] text-xs text-rust">— A DECADE OF WANDERING</p>
        <div className="space-y-3">
          <h1 className="text-4xl font-normal leading-tight text-ink sm:text-5xl">Everywhere I&apos;ve been</h1>
          <p className="max-w-3xl text-base leading-8 text-ink-soft sm:text-lg">
            {stats.totalCities} cities · {stats.totalCountries} countries · {stats.yearsActive} years · since {stats.earliestYear}
          </p>
        </div>
      </div>

      <FootprintMap cities={cities} onCitySelect={setActiveCitySlug} />

      <div className="rounded-[20px] border border-sand-deep bg-cream-card p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setLedgerOpen((value) => !value)}
          className="flex w-full items-center justify-between text-left text-sm text-ink-soft"
        >
          <span className="font-serif italic">↓ See every city (the full ledger)</span>
          <span className="font-mono uppercase tracking-[0.28em] text-ink-muted">
            CN {cnCount} · US {usCount} · INTL {intlCount}
          </span>
        </button>
        {ledgerOpen ? (
          <div className="mt-6 grid gap-6 grid-cols-1 sm:grid-cols-3">
            {ledgerGroups.map((group) => (
              <div key={group.label}>
                <p className="font-serif italic text-sm text-rust">{group.label} · {group.cities.length}</p>
                <ul className="mt-4 space-y-2 text-sm text-ink-soft">
                  {group.cities.map((city) => (
                    <li key={city.slug}>
                      <button
                        type="button"
                        onClick={() => setActiveCitySlug(city.slug)}
                        className="text-left transition hover:text-ink"
                      >
                        {city.name}
                        {city.featured ? <span className="ml-2 text-ink-muted">•</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="font-mono uppercase tracking-[0.28em] text-xs text-rust">— featured journeys</p>
          <p className="text-xs uppercase tracking-[0.28em] text-ink-muted">browse stories</p>
        </div>
        <FeaturedGrid cities={cities.filter((city) => city.featured)} onSelectCity={setActiveCitySlug} />
      </div>

      <CityModal city={activeCity} open={Boolean(activeCity)} onClose={() => setActiveCitySlug(null)} />
    </section>
  );
}
