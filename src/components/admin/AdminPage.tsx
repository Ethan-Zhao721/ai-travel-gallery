'use client';

import { useEffect, useMemo, useState } from 'react';
import { cities } from '../../data/cities';
import { addUploadedPhoto, getUploadedPhotos, getUploadedPhotosForCity, UploadedPhoto } from '../../lib/uploadedPhotos';
import { City } from '../../types';

const ADMIN_PASSWORD = 'traveladmin';

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read file')); 
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function getImageSize(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = reject;
    img.src = src;
  });
}

function makeId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [selectedCitySlug, setSelectedCitySlug] = useState(cities[0]?.slug ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [story, setStory] = useState('');
  const [uploads, setUploads] = useState<UploadedPhoto[]>([]);

  const selectedCity = useMemo(
    () => cities.find((city) => city.slug === selectedCitySlug) ?? cities[0],
    [selectedCitySlug]
  );

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (localStorage.getItem('travel-gallery-admin-authenticated') === 'true') {
      setAuthenticated(true);
      setUploads(getUploadedPhotos());
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      setUploads(getUploadedPhotos());
    }
  }, [authenticated]);

  const handleLogin = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setError('');
      if (typeof window !== 'undefined') {
        localStorage.setItem('travel-gallery-admin-authenticated', 'true');
      }
      setUploads(getUploadedPhotos());
      return;
    }
    setError('Incorrect password.');
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('travel-gallery-admin-authenticated');
    }
    setAuthenticated(false);
    setPassword('');
    setError('');
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    if (!selected) {
      setPreview(null);
      return;
    }

    fileToDataUrl(selected).then(setPreview).catch(() => setPreview(null));
  };

  const handleUpload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || !selectedCitySlug) {
      setError('Choose a city and a file to upload.');
      return;
    }

    try {
      const src = await fileToDataUrl(file);
      const { width, height } = await getImageSize(src);
      const upload: UploadedPhoto = {
        id: makeId(),
        citySlug: selectedCitySlug,
        src,
        alt: caption || `${selectedCity?.name} photo`,
        caption: caption || undefined,
        story: story || undefined,
        width,
        height,
        createdAt: Date.now(),
      };

      addUploadedPhoto(upload);
      setUploads(getUploadedPhotos());
      setFile(null);
      setPreview(null);
      setCaption('');
      setStory('');
      setError('');
    } catch {
      setError('Unable to upload the file. Try a different image.');
    }
  };

  const cityUploads = useMemo(
    () => (selectedCitySlug ? getUploadedPhotosForCity(selectedCitySlug) : []),
    [selectedCitySlug, uploads]
  );

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-xl px-4 py-10">
        <div className="rounded-[28px] border border-sand-deep bg-cream-card p-8 shadow-soft">
          <h1 className="mb-4 text-3xl font-normal tracking-tight text-ink">Admin login</h1>
          <p className="mb-6 text-sm text-ink-soft">Enter your password to access the photo upload panel.</p>
          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block text-sm text-ink-muted">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-sand-deep bg-sand px-4 py-3 text-sm text-ink outline-none transition focus:border-ink"
              />
            </label>
            {error ? <p className="text-sm text-rose-500">{error}</p> : null}
            <button type="submit" className="rounded-full bg-terracotta px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c64a29]">
              Enter admin mode
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 rounded-[28px] border border-sand-deep bg-cream-card p-6 shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-normal tracking-tight text-ink">Admin upload</h1>
          <p className="mt-2 text-sm text-ink-soft">Upload photos locally and preview them in the city gallery.</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-full border border-sand-deep bg-white px-4 py-2 text-sm text-ink transition hover:bg-sand"
        >
          Logout
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-[28px] border border-sand-deep bg-white p-6 shadow-soft">
          <h2 className="mb-4 text-xl font-semibold text-ink">Upload a photo</h2>
          <form onSubmit={handleUpload} className="space-y-5">
            <label className="block text-sm text-ink-muted">
              City
              <select
                value={selectedCitySlug}
                onChange={(event) => setSelectedCitySlug(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-sand-deep bg-sand px-4 py-3 text-sm text-ink outline-none"
              >
                {cities.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {city.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm text-ink-muted">
              Photo file
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="mt-2 w-full text-sm text-ink"
              />
            </label>

            {preview ? (
              <div className="overflow-hidden rounded-3xl border border-sand-deep bg-black">
                <img src={preview} alt="Preview" className="h-auto w-full object-cover" />
              </div>
            ) : null}

            <label className="block text-sm text-ink-muted">
              Caption
              <input
                type="text"
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                placeholder="Short image caption"
                className="mt-2 w-full rounded-3xl border border-sand-deep bg-sand px-4 py-3 text-sm text-ink outline-none"
              />
            </label>

            <label className="block text-sm text-ink-muted">
              Story or notes
              <textarea
                value={story}
                onChange={(event) => setStory(event.target.value)}
                rows={4}
                placeholder="Add a little context for this photo."
                className="mt-2 w-full rounded-3xl border border-sand-deep bg-sand px-4 py-3 text-sm text-ink outline-none"
              />
            </label>

            {error ? <p className="text-sm text-rose-500">{error}</p> : null}

            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-full bg-terracotta px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c64a29]"
            >
              Upload photo
            </button>
          </form>
        </section>

        <section className="rounded-[28px] border border-sand-deep bg-white p-6 shadow-soft">
          <h2 className="mb-4 text-xl font-semibold text-ink">Current uploads</h2>
          <p className="mb-5 text-sm text-ink-soft">
            Uploaded images are stored locally in your browser and will appear in the city gallery.
          </p>
          <div className="space-y-4">
            {cityUploads.length === 0 ? (
              <p className="text-sm text-ink-muted">No uploads yet for this city.</p>
            ) : (
              cityUploads.map((upload) => (
                <div key={upload.id} className="rounded-3xl border border-sand-deep bg-sand p-4">
                  <p className="font-semibold text-ink">{upload.caption || 'Uploaded photo'}</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-ink-muted">
                    {selectedCity?.name}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
