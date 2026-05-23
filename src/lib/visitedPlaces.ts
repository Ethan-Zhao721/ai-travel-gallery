import visitedJson from '../data/visited.json';

type VisitedEntry = string | {
  name?: string;
  coordinates?: number[];
  starred?: boolean;
};

type VisitedData = Record<string, VisitedEntry[]>;

export type VisitedPlace = {
  country: string;
  name: string;
  coordinates?: [number, number];
  starred: boolean;
};

export type VisitedCountry = {
  name: string;
  places: VisitedPlace[];
};

const visitedData = visitedJson as VisitedData;

function getCoordinates(entry: VisitedEntry) {
  if (typeof entry === 'string' || !Array.isArray(entry.coordinates)) {
    return undefined;
  }

  const [longitude, latitude] = entry.coordinates;
  return typeof longitude === 'number' && typeof latitude === 'number'
    ? [longitude, latitude] as [number, number]
    : undefined;
}

function getPlace(country: string, entry: VisitedEntry): VisitedPlace | null {
  const name = typeof entry === 'string' ? entry : entry.name?.trim();

  if (!name) {
    return null;
  }

  return {
    country,
    name,
    coordinates: getCoordinates(entry),
    starred: typeof entry === 'object' ? Boolean(entry.starred) : false,
  };
}

export const visitedCountries: VisitedCountry[] = Object.entries(visitedData).map(([name, entries]) => ({
  name,
  places: entries.map((entry) => getPlace(name, entry)).filter((place): place is VisitedPlace => Boolean(place)),
}));

export const visitedPlaces = visitedCountries.flatMap((country) => country.places);
