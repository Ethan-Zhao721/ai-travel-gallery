import { visitedCountries, type VisitedCountry } from './visitedPlaces';

export function getCountrySlug(countryName: string) {
  return countryName
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getVisitedCountryBySlug(countrySlug: string): VisitedCountry | undefined {
  return visitedCountries.find((country) => getCountrySlug(country.name) === countrySlug);
}

export function normalizeCountryName(countryName: string) {
  return countryName === 'United States of America' ? 'United States' : countryName;
}
