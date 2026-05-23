**Architecture Design — Travel Gallery**

**Overview**
- Purpose: client-first React portfolio that visualizes visited countries/cities and stores user-uploaded photos locally or in cloud storage. Targets offline-friendly local usage during development and an S3-backed production flow for public hosting.
- Tech stack: React + TypeScript (CRA), Tailwind CSS, D3 for map rendering, TopoJSON world data, IndexedDB (via `idb`) for client storage, Express presign server using AWS SDK v3 for S3 uploads.

**High-level Components**
- `src/components/journey/FootprintMap.tsx`
  - Renders visited countries and city markers using `d3-geo` + TopoJSON.
  - Projection fits to visited countries only; visited-feature collection computed from `src/data/visited.json` + `cities` dataset.
- `src/components/journey/CityModal.tsx`
  - Displays gallery for a selected city. Loads uploaded photos from IndexedDB at runtime and merges them with bundled city photos.
- `src/components/admin/AdminPage.tsx`
  - Admin upload UI. Handles authentication (simple password guard stored in `localStorage` for now), file selection, client-side resizing, and storage via `src/lib/uploadedPhotos.ts`.

**Core libraries / helpers**
- `src/data/visited.json` — user-editable list of visited countries and cities. The repo contains normalized entries including coordinates.
- `src/lib/geocode.ts` — local city → coordinates resolver (fallback when visited.json lists names only).
- `src/lib/imageUtils.ts` — simple client-side resizing helper (canvas + createImageBitmap) used to produce thumbnail/medium blobs.
- `src/lib/uploadedPhotos.ts` — IndexedDB-backed store using `idb`. Schema stores blobs for `thumb`, `medium`, and `original` with metadata (id, citySlug, caption, createdAt). Public helper functions provide object-URL results for UI.
- `server/presign.js` — example Express endpoint that returns presigned PUT URLs for S3 uploads (uses `@aws-sdk/client-s3` and `@aws-sdk/s3-request-presigner`).

**Data flow — Upload (client-only IndexedDB)**
1. Admin selects a city and file in `AdminPage`.
2. Client generates resized blobs: `thumb` (~400px), `medium` (~1400px), and retains `original` (File/blob).
3. `addUploadedPhoto()` writes a `StoredPhoto` into IndexedDB: blobs + metadata.
4. `CityModal` reads IndexedDB (`getUploadedPhotosForCity`) and displays thumbnails via `URL.createObjectURL`.

Notes: storing blobs in IndexedDB avoids expensive base64 strings in `localStorage`, improves performance and scales better locally.

**Data flow — Production (S3 presigned flow)**
1. Client requests a presigned PUT URL from the server (`/presign`) passing `key` and `contentType`.
2. Server uses AWS credentials (kept only on server) to sign a short-lived URL and returns it.
3. Client PUTs the blob (thumb/medium/original) directly to S3 using the presigned URL.
4. Client stores metadata (public S3 URLs) in your preferred metadata store (could be a server DB or a JSON file). Optionally also cache the thumb in IndexedDB for offline UI.

**Storage strategy & rationale**
- Local development / single-admin: IndexedDB only — fast, offline, free, simple.
- Public production: S3 + CDN for durable, scalable hosting and global performance. Keep small thumbnails cached locally to minimize repeated network retrievals.

**Schema (IndexedDB)**
- Object store `photos` (keyPath: `id`)
  - Fields: `id`, `citySlug`, `alt`, `caption`, `story`, `width`, `height`, `mimeType`, `createdAt`, `thumb` (Blob), `medium` (Blob), `original` (Blob)
  - Index: `by-city` on `citySlug` for efficient queries.

**Security & privacy**
- Admin authentication is currently a fixed password in `AdminPage` (`ADMIN_PASSWORD = 'traveladmin'`). This is suitable for early development only — replace with server-side auth for production.
- AWS credentials must never be committed. Use environment variables and a secure server to generate presigned URLs.

**Migration**
- If earlier uploads exist in `localStorage` as data URLs, implement a migration script that reads them, converts data URLs to Blobs, and writes them into IndexedDB (optionally deleting the `localStorage` key afterwards). This ensures existing user data persists.

**Scalability considerations**
- IndexedDB limits vary: do not rely on it for long-term storage of many multi-megabyte originals (e.g., 500×5MB). Use cloud object storage for originals and keep only compressed/thumbnail copies locally.
- Use a CDN in front of S3 for production to minimize latency and egress costs.

**Operational notes**
- Presign server example: `server/presign.js`. Requires `.env` with `AWS_REGION` and `AWS_S3_BUCKET`, and AWS credentials in the environment.
- Keep server minimal: only issue presigned URLs; client uploads directly to S3 to reduce server bandwidth.

**Running locally**
- Install frontend deps in repo root and build as normal (`npm install`, `npm run build`).
- Start presign server (after setting env vars):

```bash
node server/presign.js
```

**Next steps (recommended roadmap)**
- Implement migration tool to import existing `localStorage` images into IndexedDB.
- Add server-side metadata store (Postgres / DynamoDB) to record uploaded S3 URLs and photo metadata when moving to S3.
- Replace the dev `ADMIN_PASSWORD` with real auth (OAuth or server sessions) before public launch.
- Add background sync / retry logic for presigned uploads when network is flaky.
- Consider converting uploads to WebP for smaller sizes (client-side conversion available in `canvas.toBlob`).

**References**
- Files to review: `src/components/admin/AdminPage.tsx`, `src/lib/uploadedPhotos.ts`, `src/lib/imageUtils.ts`, `src/components/journey/CityModal.tsx`, `src/components/journey/FootprintMap.tsx`, `server/presign.js`.

*** End of document ***
