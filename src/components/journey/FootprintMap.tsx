import { feature } from 'topojson-client';
import { geoNaturalEarth1, geoPath, type GeoProjection } from 'd3-geo';
import { useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import worldAtlas from 'world-atlas/countries-110m.json';
import { getCountrySlug } from '../../lib/countryRoutes';
import { visitedCountries } from '../../lib/visitedPlaces';

type CountryFeature = GeoJSON.Feature<GeoJSON.Geometry, { name: string }>;

const MAP_WIDTH = 720;
const MAP_HEIGHT = 360;
const MAP_CROP_Y = 36;
const MAP_CROP_HEIGHT = 235;
const MAP_PADDING = -12;
const countryPopulationMillions: Record<string, number> = {
  China: 1410,
  'United States of America': 335,
  Japan: 124,
  Thailand: 72,
  France: 68,
  'United Kingdom': 67,
  Italy: 59,
  Spain: 48,
  Portugal: 10,
  Greece: 10,
};
const countryMarkerLabels: Record<string, string> = {
  China: 'CN',
  'United States of America': 'US',
  Japan: 'JP',
  Thailand: 'TH',
  France: 'FR',
  'United Kingdom': 'UK',
  Italy: 'IT',
  Spain: 'ES',
  Portugal: 'PT',
  Greece: 'GR',
};

const worldFeatures = feature(worldAtlas as any, (worldAtlas as any).objects.countries) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, { name: string }>;
const mapCountryFeatures = (worldFeatures.features as CountryFeature[]).filter(
  (country) => !country.properties.name.includes('Antarctic')
);
const visitedCountryNames = new Set(
  visitedCountries.filter((country) => country.places.length > 0).map((country) => country.name)
);

function featureCollection(features: CountryFeature[]) {
  return {
    type: 'FeatureCollection',
    features,
  } as GeoJSON.FeatureCollection<GeoJSON.Geometry, { name: string }>;
}

function getAverageCoordinates(country: typeof visitedCountries[number]) {
  const coordinates = country.places
    .map((place) => place.coordinates)
    .filter((placeCoordinates): placeCoordinates is [number, number] => Boolean(placeCoordinates));

  if (coordinates.length === 0) return null;

  const [longitudeTotal, latitudeTotal] = coordinates.reduce(
    ([longitudeSum, latitudeSum], [longitude, latitude]) => [longitudeSum + longitude, latitudeSum + latitude],
    [0, 0]
  );

  return [longitudeTotal / coordinates.length, latitudeTotal / coordinates.length] as [number, number];
}

function getPopulationRadius(countryName: string) {
  const population = countryPopulationMillions[countryName] ?? 20;
  return Math.min(12, Math.max(6.4, 4 + Math.log10(population) * 2.6));
}

function getPlaceMarker(countryName: string, placeName: string, projection: GeoProjection) {
  const country = visitedCountries.find((country) => country.name === countryName);
  const place = country?.places.find((place) => place.name === placeName && place.coordinates);
  const projected = place?.coordinates ? projection(place.coordinates) : null;

  return country && place && projected
    ? {
        country,
        place,
        projected,
      }
    : null;
}

export function FootprintMap() {
  const navigate = useNavigate();
  const [hoveredCountryTooltip, setHoveredCountryTooltip] = useState<{
    name: string;
    x: number;
    y: number;
  } | null>(null);
  const [hoveredCountryKey, setHoveredCountryKey] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const projection = useMemo(
    () =>
      geoNaturalEarth1().fitExtent(
        [[MAP_PADDING, MAP_PADDING], [MAP_WIDTH - MAP_PADDING, MAP_HEIGHT - MAP_PADDING]],
        featureCollection(mapCountryFeatures)
      ),
    []
  );
  const pathGenerator = useMemo(() => geoPath().projection(projection), [projection]);
  const visitedCountryMarkers = useMemo(
    () =>
      visitedCountries
        .filter((country) => country.places.length > 0)
        .map((country) => {
          const coordinates = getAverageCoordinates(country);
          const projected = coordinates ? projection(coordinates) : null;
          return projected
            ? {
                country,
                projected,
                radius: getPopulationRadius(country.name),
              }
            : null;
        })
        .filter((marker): marker is { country: typeof visitedCountries[number]; projected: [number, number]; radius: number } => Boolean(marker)),
    [projection]
  );
  const alaskaMarker = useMemo(
    () => getPlaceMarker('United States of America', 'Alaska', projection),
    [projection]
  );

  const showTooltip = (event: ReactMouseEvent<SVGGElement>, name: string) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHoveredCountryTooltip({
      name,
      x: event.clientX - rect.left + 12,
      y: event.clientY - rect.top + 12,
    });
  };

  return (
    <div ref={containerRef} className="relative overflow-hidden bg-sand px-0 pb-0 pt-0">
      <svg viewBox={`0 ${MAP_CROP_Y} ${MAP_WIDTH} ${MAP_CROP_HEIGHT}`} className="block w-full max-w-full" role="img" aria-label="Travel footprint map">
        <rect x="0" y={MAP_CROP_Y} width={MAP_WIDTH} height={MAP_CROP_HEIGHT} fill="#F5E9D9" />
        <defs>
          <filter id="footprint-country-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0.85  0 1 0 0 0.35  0 0 1 0 0.19  0 0 0 0.48 0"
              result="glow"
            />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="footprint-map-fade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#fff" stopOpacity="0" />
            <stop offset="16%" stopColor="#fff" stopOpacity="1" />
            <stop offset="84%" stopColor="#fff" stopOpacity="1" />
            <stop offset="100%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="footprint-map-mask">
            <rect x="0" y={MAP_CROP_Y} width={MAP_WIDTH} height={MAP_CROP_HEIGHT} fill="url(#footprint-map-fade)" />
          </mask>
        </defs>
        <g mask="url(#footprint-map-mask)">
          {mapCountryFeatures.map((country, index) => {
            const countryName = country.properties?.name ?? `country-${index}`;
            const isVisitedCountry = visitedCountryNames.has(countryName);
            return (
              <path
                key={`${countryName}-${index}`}
                className={`footprint-world-country${isVisitedCountry ? ' is-visited' : ''}`}
                d={pathGenerator(country) || undefined}
              />
            );
          })}
        </g>
        {visitedCountryMarkers.map(({ country, projected, radius }) => {
          const countryKey = getCountrySlug(country.name);
          const [x, y] = projected;
          return (
            <g
              key={countryKey}
              className={`footprint-country-marker${hoveredCountryKey === countryKey ? ' is-hovered' : ''}`}
              role="button"
              tabIndex={0}
              aria-label={`${country.name}, ${country.places.length} visited cities`}
              onClick={() => navigate(`/journey/country/${countryKey}`)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  navigate(`/journey/country/${countryKey}`);
                }
              }}
              onMouseMove={(event) => {
                setHoveredCountryKey(countryKey);
                showTooltip(event, `${country.name} · ${country.places.length} cities`);
              }}
              onMouseLeave={() => {
                setHoveredCountryKey(null);
                setHoveredCountryTooltip(null);
              }}
            >
              <circle className="footprint-country-marker-glow" cx={x} cy={y} r={radius + 3} fill="#D85A30" />
              <circle className="footprint-country-marker-fill" cx={x} cy={y} r={radius} filter="url(#footprint-country-glow)" />
              <text x={x} y={y} textAnchor="middle" className="footprint-country-marker-label">
                {countryMarkerLabels[country.name] ?? country.name.slice(0, 2).toUpperCase()}
              </text>
            </g>
          );
        })}
        {alaskaMarker ? (
          <g
            className={`footprint-country-marker footprint-place-marker${hoveredCountryKey === 'alaska' ? ' is-hovered' : ''}`}
            role="button"
            tabIndex={0}
            aria-label="Alaska, visited state"
            onClick={() => navigate('/journey/country/united-states-of-america')}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                navigate('/journey/country/united-states-of-america');
              }
            }}
            onMouseMove={(event) => {
              setHoveredCountryKey('alaska');
              showTooltip(event, 'Alaska · visited state');
            }}
            onMouseLeave={() => {
              setHoveredCountryKey(null);
              setHoveredCountryTooltip(null);
            }}
          >
            <circle className="footprint-country-marker-glow" cx={alaskaMarker.projected[0]} cy={alaskaMarker.projected[1]} r={9} fill="#D85A30" />
            <circle className="footprint-country-marker-fill" cx={alaskaMarker.projected[0]} cy={alaskaMarker.projected[1]} r={6.4} filter="url(#footprint-country-glow)" />
            <text x={alaskaMarker.projected[0]} y={alaskaMarker.projected[1]} textAnchor="middle" className="footprint-country-marker-label">
              AK
            </text>
          </g>
        ) : null}
      </svg>
      {hoveredCountryTooltip ? (
        <div
          className="pointer-events-none absolute z-10 rounded-md bg-ink px-2 py-1 text-[11px] text-white shadow-soft"
          style={{ left: hoveredCountryTooltip.x, top: hoveredCountryTooltip.y }}
        >
          {hoveredCountryTooltip.name}
        </div>
      ) : null}
    </div>
  );
}
