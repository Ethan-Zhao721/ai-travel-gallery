import { City } from '../types';

export function modeForCity(city: City) {
  if (city.mode && city.mode !== 'auto') {
    return city.mode;
  }

  const photoCount = city.photos.length;
  const hasStories = city.photos.some((photo) => Boolean(photo.story));

  if (photoCount <= 4 && hasStories) {
    return 'stories';
  }

  if (photoCount >= 5 && hasStories) {
    return 'full';
  }

  if (photoCount >= 5) {
    return 'gallery';
  }

  return 'stories';
}
