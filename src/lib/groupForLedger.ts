import { City } from '../types';

export type LedgerGroup = {
  label: string;
  cities: City[];
};

export function groupForLedger(cities: City[]): LedgerGroup[] {
  const cnCities = cities.filter((city) => city.countryCode === 'CN');
  const usCities = cities.filter((city) => city.countryCode === 'US');
  const otherCities = cities.filter((city) => city.countryCode !== 'CN' && city.countryCode !== 'US');

  return [
    { label: 'CHINA', cities: cnCities },
    { label: 'UNITED STATES', cities: usCities },
    { label: 'INTL', cities: otherCities },
  ];
}
