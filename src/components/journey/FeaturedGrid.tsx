'use client';

import { City } from '../../types';
import { CityCard } from './CityCard';

type FeaturedGridProps = {
  cities: City[];
  onSelectCity: (slug: string) => void;
};

export function FeaturedGrid({ cities, onSelectCity }: FeaturedGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cities.map((city) => (
        <CityCard key={city.slug} city={city} onClick={() => onSelectCity(city.slug)} />
      ))}
    </div>
  );
}
