export type Photo = {
  src: string;
  alt: string;
  caption?: string;
  story?: string;
  width: number;
  height: number;
};

export type ModalMode = 'auto' | 'stories' | 'gallery' | 'full';

export type City = {
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  year: number;
  featured: boolean;
  mapCoords?: { x: number; y: number };
  tagline?: string;
  overview?: string;
  coverPhotoIndex?: number;
  mode?: ModalMode;
  photos: Photo[];
};
