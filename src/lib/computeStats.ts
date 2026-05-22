import { City } from '../types';

export function computeStats(cities: City[]) {
  const totalCities = cities.length;
  const totalCountries = new Set(cities.map((city) => city.countryCode)).size;
  const years = cities.map((city) => city.year);
  const earliestYear = Math.min(...years);
  const currentYear = new Date().getFullYear();
  const yearsActive = currentYear - earliestYear;

  return {
    totalCities,
    totalCountries,
    earliestYear,
    yearsActive,
  };
}
