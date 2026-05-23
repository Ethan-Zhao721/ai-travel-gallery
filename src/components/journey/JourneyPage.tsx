'use client';

import { useState } from 'react';
import { visitedCountries, visitedPlaces } from '../../lib/visitedPlaces';
import { FootprintMap } from './FootprintMap';

export function JourneyPage() {
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const visitedCountriesWithCities = visitedCountries.filter((country) => country.places.length > 0);

  return (
    <section className="space-y-0">
      <div className="relative left-1/2 w-screen -translate-x-1/2">
        <div className="bg-sand">
          <div className="space-y-6 px-6 pb-3 pt-6 sm:px-10 sm:pt-10">
            <p className="font-mono uppercase tracking-[0.28em] text-xs text-rust">— A DECADE OF WANDERING</p>
            <div className="space-y-3">
              <h1 className="text-4xl font-normal leading-tight text-ink sm:text-5xl">Everywhere I&apos;ve been</h1>
              <p className="max-w-3xl text-base leading-8 text-ink-soft sm:text-lg">
                {visitedPlaces.length} cities · {visitedCountriesWithCities.length} countries
              </p>
            </div>
          </div>
          <FootprintMap />
        </div>
      </div>

      <div className="rounded-[20px] border border-sand-deep bg-cream-card p-5 sm:p-6">
        <button
          type="button"
          onClick={() => setLedgerOpen((value) => !value)}
          className="flex w-full items-center justify-between text-left text-sm text-ink-soft"
        >
          <span className="font-serif italic">↓ See every city (the full ledger)</span>
          <span className="font-mono uppercase tracking-[0.28em] text-ink-muted">
            {visitedCountriesWithCities.length} countries · {visitedPlaces.length} cities
          </span>
        </button>
        {ledgerOpen ? (
          <div className="mt-6 grid gap-6 grid-cols-1 sm:grid-cols-3">
            {visitedCountriesWithCities.map((country) => (
              <div key={country.name}>
                <p className="font-serif italic text-sm text-rust">{country.name} · {country.places.length}</p>
                <ul className="mt-4 space-y-2 text-sm text-ink-soft">
                  {country.places.map((place) => (
                    <li key={`${country.name}-${place.name}`}>{place.name}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : null}
      </div>

    </section>
  );
}
