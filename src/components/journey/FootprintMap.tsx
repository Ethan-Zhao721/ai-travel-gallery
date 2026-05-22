'use client';

import { City } from '../../types';

type FootprintMapProps = {
  cities: City[];
  onCitySelect: (slug: string) => void;
};

export function FootprintMap({ cities, onCitySelect }: FootprintMapProps) {
  const featured = cities.filter((city) => city.featured && city.mapCoords);
  const otherCities = cities.filter((city) => !city.featured && city.mapCoords);

  return (
    <div className="overflow-hidden rounded-3xl border border-sand-deep bg-sand p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-[0.3em] text-ink-muted">
        <span>Footprint map</span>
        <span>tap a pin to open</span>
      </div>
      <svg viewBox="0 0 600 240" className="w-full max-w-full" role="img" aria-label="Travel footprint map">
        <rect x="0" y="0" width="600" height="240" rx="20" fill="#F5E9D9" />
        <path d="M70 40C102 34 126 72 142 94C154 110 164 132 168 156C172 180 146 196 120 184C94 172 72 150 70 124C68 98 60 56 70 40Z" fill="#E8D5B7" stroke="#993C1D" strokeDasharray="3 4" strokeWidth="1" />
        <path d="M230 28C260 22 294 44 310 76C326 108 318 144 292 156C266 168 234 156 212 132C190 108 202 60 230 28Z" fill="#E8D5B7" stroke="#993C1D" strokeDasharray="3 4" strokeWidth="1" />
        <path d="M340 72C378 58 430 72 470 92C510 112 520 158 490 190C460 222 400 206 360 190C320 174 312 108 340 72Z" fill="#E8D5B7" stroke="#993C1D" strokeDasharray="3 4" strokeWidth="1" />
        <path d="M486 176C500 172 520 180 528 196C536 212 534 228 516 234C498 240 478 232 468 214C458 196 470 178 486 176Z" fill="#E8D5B7" stroke="#993C1D" strokeDasharray="3 4" strokeWidth="1" />
        {otherCities.map((city) => {
          const coords = city.mapCoords!;
          return (
            <circle key={city.slug} cx={coords.x} cy={coords.y} r="2.5" fill="#D85A30" fillOpacity="0.75" />
          );
        })}
        {featured.map((city) => {
          const coords = city.mapCoords!;
          return (
            <g
              key={city.slug}
              role="button"
              tabIndex={0}
              onClick={() => onCitySelect(city.slug)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  onCitySelect(city.slug);
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <circle cx={coords.x} cy={coords.y} r="9" fill="none" stroke="#D85A30" strokeWidth="1.5" />
              <circle cx={coords.x} cy={coords.y} r="3.5" fill="#D85A30" />
              <title>{city.name}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
