'use client';

import { useEffect, useMemo, useState } from 'react';
import visitedData from '../../data/visited.json';
import cityStyles from '../../data/cityStyles.json';
import { galleryStyles } from '../../data/galleryStyles';
import { addUploadedPhoto, deleteUploadedPhoto, getUploadedPhotos, UploadedPhoto } from '../../lib/uploadedPhotos';
import { resizeImageFile } from '../../lib/imageUtils';

type VisitedEntry = { name: string; coordinates: [number, number]; starred?: boolean };

const countries = Object.keys(visitedData).sort((a, b) => a.localeCompare(b));

const citiesByCountry = Object.fromEntries(
  (Object.entries(visitedData) as [string, VisitedEntry[]][]).map(([country, cities]) => [
    country,
    cities.map((city) => ({ name: city.name, slug: city.name.toLowerCase().replace(/\s+/g, '-') })),
  ])
);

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
  const [selectedCountry, setSelectedCountry] = useState(countries[0] ?? '');
  const [selectedCitySlug, setSelectedCitySlug] = useState(
    citiesByCountry[countries[0] ?? '']?.[0]?.slug ?? ''
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [story, setStory] = useState('');
  const [uploads, setUploads] = useState<UploadedPhoto[]>([]);

  const citiesForCountry = useMemo(() => citiesByCountry[selectedCountry] ?? [], [selectedCountry]);

  const selectedCity = useMemo(
    () => citiesForCountry.find((city) => city.slug === selectedCitySlug) ?? citiesForCountry[0],
    [citiesForCountry, selectedCitySlug]
  );

  const handleCountryChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const country = event.target.value;
    setSelectedCountry(country);
    setSelectedCitySlug(citiesByCountry[country]?.[0]?.slug ?? '');
  };

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    if (localStorage.getItem('travel-gallery-admin-authenticated') === 'true') {
      setAuthenticated(true);
      getUploadedPhotos().then((list) => setUploads(list));
    }
  }, []);

  useEffect(() => {
    if (authenticated) {
      getUploadedPhotos().then((list) => setUploads(list));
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
      getUploadedPhotos().then((list) => setUploads(list));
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
      // create resized blobs: thumb and medium; keep original as blob
      const originalBlob = file;
      const thumbBlob = await resizeImageFile(file, 400);
      const mediumBlob = await resizeImageFile(file, 1400);
      const previewUrl = URL.createObjectURL(mediumBlob);
      const { width, height } = await getImageSize(previewUrl);
      URL.revokeObjectURL(previewUrl);
      // build stored photo record
      const stored = {
        id: makeId(),
        citySlug: selectedCitySlug,
        alt: caption || `${selectedCity?.name} photo`,
        caption: caption || undefined,
        story: story || undefined,
        width,
        height,
        createdAt: Date.now(),
        thumb: thumbBlob,
        medium: mediumBlob,
        original: originalBlob,
      };

      await addUploadedPhoto(stored as any);
      const list = await getUploadedPhotos();
      setUploads(list);
      setFile(null);
      setPreview(null);
      setCaption('');
      setStory('');
      setError('');
    } catch {
      setError('Unable to upload the file. Try a different image.');
    }
  };

  const handleDelete = async (id: string) => {
    await deleteUploadedPhoto(id);
    const list = await getUploadedPhotos();
    setUploads(list);
  };

  const cityUploads = useMemo(() => uploads.filter((u) => u.citySlug === selectedCitySlug), [uploads, selectedCitySlug]);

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
              Country
              <select
                value={selectedCountry}
                onChange={handleCountryChange}
                className="mt-2 w-full rounded-3xl border border-sand-deep bg-sand px-4 py-3 text-sm text-ink outline-none"
              >
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-ink-muted">
              City
              <select
                value={selectedCitySlug}
                onChange={(event) => setSelectedCitySlug(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-sand-deep bg-sand px-4 py-3 text-sm text-ink outline-none"
              >
                {citiesForCountry.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {city.name}
                  </option>
                ))}
              </select>
            </label>

            {selectedCity ? (() => {
              const style = galleryStyles.find((s) => s.id === ((cityStyles as Record<string, string>)[selectedCitySlug] ?? 'organic'));
              return style ? (
                <div className="rounded-2xl border border-sand-deep bg-sand px-4 py-3">
                  <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-ink-muted">Display style</p>
                  <p className="mt-1 text-sm font-medium text-terracotta">{style.name}</p>
                  <p className="mt-0.5 text-[11px] text-ink-muted">{style.description}</p>
                  <p className="mt-1.5 text-[10px] font-mono text-ink-muted/60">Edit cityStyles.json to change</p>
                </div>
              ) : null;
            })() : null}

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
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-ink">{upload.caption || 'Uploaded photo'}</p>
                    <button
                      type="button"
                      onClick={() => handleDelete(upload.id)}
                      className="shrink-0 rounded-full px-3 py-1 text-xs text-rose-500 transition hover:bg-rose-50"
                    >
                      Remove
                    </button>
                  </div>
                  <div className="mt-1 flex items-center gap-3">
                    <p className="text-xs uppercase tracking-[0.24em] text-ink-muted">{selectedCity?.name}</p>
                    <span className="rounded-full bg-terracotta/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-terracotta">
                      {galleryStyles.find((s) => s.id === ((cityStyles as Record<string, string>)[selectedCitySlug] ?? 'organic'))?.name ?? 'Journal Float'}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
