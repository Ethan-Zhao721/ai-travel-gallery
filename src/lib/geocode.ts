// Simple local geocode helper with a whitelist of common city coordinates.
// Returns [lon, lat] for known names, or null if unknown.
export const CITY_COORDINATES: Record<string, [number, number]> = {
  'chiang mai': [98.9817, 18.7883],
  'chiangmai': [98.9817, 18.7883],
  'bangkok': [100.5018, 13.7563],
  'pattaya': [100.9925, 12.9236],
  'phoenix': [-112.0740, 33.4484],
  'arizona': [-112.0740, 33.4484],
  'philadelphia': [-75.1652, 39.9526],
  'virginia': [-77.4360, 37.5407],
  'los angeles': [-118.2437, 34.0522],
  'losangeles': [-118.2437, 34.0522],
  'edinburgh': [-3.1883, 55.9533],
  'brighton': [-0.1406, 50.8225],
  'london': [-0.1276, 51.5074],
  'cambridge': [0.1218, 52.2053],
  'porto': [-8.6291, 41.1579],
  'lisbon': [-9.1393, 38.7223],
  'paris': [2.3522, 48.8566],
  'barcelona': [2.1734, 41.3851],
  'athens': [23.7275, 37.9838],
  'rome': [12.4964, 41.9028],
  'venice': [12.3155, 45.4408],
  'florence': [11.2558, 43.7696],
  'vatican city': [12.4534, 41.9029],
};

export function getCoordinatesForCity(name: string): [number, number] | null {
  if (!name) return null;
  const key = name.trim().toLowerCase();
  return CITY_COORDINATES[key] ?? null;
}

export function normalizeCityName(name: string) {
  return name.trim();
}
