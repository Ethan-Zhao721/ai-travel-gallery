import { Photo } from '../types';

export type UploadedPhoto = Photo & {
  id: string;
  citySlug: string;
  createdAt: number;
};

const STORAGE_KEY = 'travel-gallery-uploaded-photos';

function readStorage(): UploadedPhoto[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as UploadedPhoto[]) : [];
  } catch {
    return [];
  }
}

function writeStorage(photos: UploadedPhoto[]) {
  if (typeof window === 'undefined') {
    return;
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
}

export function getUploadedPhotos(): UploadedPhoto[] {
  return readStorage();
}

export function getUploadedPhotosForCity(citySlug: string): UploadedPhoto[] {
  return readStorage().filter((photo) => photo.citySlug === citySlug);
}

export function addUploadedPhoto(photo: UploadedPhoto) {
  const photos = readStorage();
  writeStorage([photo, ...photos]);
}

export function clearUploadedPhotos() {
  writeStorage([]);
}
