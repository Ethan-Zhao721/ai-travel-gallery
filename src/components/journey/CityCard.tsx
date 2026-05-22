import { City } from '../../types';

type CityCardProps = {
  city: City;
  onClick: () => void;
};

export function CityCard({ city, onClick }: CityCardProps) {
  const photo = city.photos[city.coverPhotoIndex ?? 0];

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col overflow-hidden rounded-3xl border border-sand-deep bg-cream-card text-left transition hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand">
        <img
          src={photo.src}
          alt={photo.alt}
          className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="space-y-2 px-4 py-4">
        <p className="font-serif text-base text-ink">{city.name}</p>
        <p className="text-[10px] uppercase tracking-[0.2em] text-rust">
          {city.countryCode} · {city.year} · {city.photos.length} photos
        </p>
      </div>
    </button>
  );
}
