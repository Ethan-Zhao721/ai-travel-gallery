import { openDB, type DBSchema } from 'idb';

export type StoredPhoto = {
  id: string;
  citySlug: string;
  displayStyle?: string;
  alt?: string;
  caption?: string;
  story?: string;
  width?: number;
  height?: number;
  mimeType?: string;
  createdAt: number;
  thumb?: Blob;
  medium?: Blob;
  original?: Blob;
};

export type UploadedPhoto = {
  id: string;
  citySlug: string;
  displayStyle?: string;
  src: string; // object URL to display
  alt?: string;
  caption?: string;
  story?: string;
  width?: number;
  height?: number;
  createdAt: number;
};

interface PhotoDB extends DBSchema {
  photos: {
    key: string;
    value: StoredPhoto;
    indexes: { 'by-city': string };
  };
}

const DB_NAME = 'travel-gallery';
const STORE_NAME = 'photos';

async function getDB() {
  return openDB<PhotoDB>(DB_NAME, 1, {
    upgrade(db) {
      const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      store.createIndex('by-city', 'citySlug');
    },
  });
}

async function blobToObjectUrl(blob?: Blob | null) {
  if (!blob) return '';
  return URL.createObjectURL(blob);
}

export async function addUploadedPhoto(photo: StoredPhoto | (StoredPhoto & { src?: string })) {
  const db = await getDB();
  // If caller passed a `src` data URL (backwards compatibility), try to convert it to a Blob for original
  if ((photo as any).src && !(photo as StoredPhoto).original) {
    try {
      const dataUrl = (photo as any).src as string;
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      (photo as StoredPhoto).original = blob;
      (photo as StoredPhoto).mimeType = blob.type || 'image/jpeg';
    } catch {
      // ignore
    }
  }

  await db.put(STORE_NAME, photo as StoredPhoto);
}

export async function getUploadedPhotos(): Promise<UploadedPhoto[]> {
  const db = await getDB();
  const all = await db.getAll(STORE_NAME);
  return Promise.all(
    all.map(async (p) => ({
      id: p.id,
      citySlug: p.citySlug,
      displayStyle: p.displayStyle,
      src: (await blobToObjectUrl(p.medium ?? p.original)) || '',
      alt: p.alt,
      caption: p.caption,
      story: p.story,
      width: p.width,
      height: p.height,
      createdAt: p.createdAt,
    }))
  );
}

export async function getUploadedPhotosForCity(citySlug: string): Promise<UploadedPhoto[]> {
  const db = await getDB();
  const index = db.transaction(STORE_NAME).store.index('by-city');
  const list = await index.getAll(citySlug);
  return Promise.all(
    list.map(async (p) => ({
      id: p.id,
      citySlug: p.citySlug,
      displayStyle: p.displayStyle,
      src: (await blobToObjectUrl(p.medium ?? p.original)) || '',
      alt: p.alt,
      caption: p.caption,
      story: p.story,
      width: p.width,
      height: p.height,
      createdAt: p.createdAt,
    }))
  );
}

export async function updateUploadedPhotoStyle(id: string, displayStyle: string) {
  const db = await getDB();
  const photo = await db.get(STORE_NAME, id);
  if (!photo) return;
  await db.put(STORE_NAME, { ...photo, displayStyle });
}

export async function deleteUploadedPhoto(id: string) {
  const db = await getDB();
  await db.delete(STORE_NAME, id);
}

export async function clearUploadedPhotos() {
  const db = await getDB();
  await db.clear(STORE_NAME);
}

export async function getPhotoBlobUrl(id: string, size: 'thumb' | 'medium' | 'original' = 'medium') {
  const db = await getDB();
  const p = await db.get(STORE_NAME, id);
  if (!p) return '';
  const blob = size === 'thumb' ? p.thumb : size === 'medium' ? p.medium : p.original;
  return blob ? URL.createObjectURL(blob) : '';
}
