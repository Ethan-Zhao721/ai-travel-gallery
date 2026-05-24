# Immich Photo Workflow Requirements

## 1. Feature Summary

The Immich photo workflow uses a private Immich library as the source for travel photo metadata, then exports a clean website-ready photo manifest for the travel portfolio.

Goal: upload and organize photos in Immich, extract metadata such as date, GPS location, dimensions, camera information, albums, and tags, then map those photos into the site's country and city galleries.

Current implementation status: **planned**.

## 2. Why Immich

Immich is useful for this project because it can:
- Store the owner's full private travel photo library.
- Extract EXIF metadata from uploaded photos.
- Preserve date/time and location information.
- Organize photos with albums and tags.
- Expose asset, album, tag, and search APIs.
- Keep the website editing workflow separate from manual source-code photo updates.

Immich should be treated as the private photo library and metadata source, not as the public production image CDN.

## 3. Source Files

Planned primary implementation files:
- `/scripts/sync-immich-gallery.ts` — local script that reads Immich data and generates site data
- `/src/data/immichPhotos.json` — generated website photo manifest
- `/src/data/photoOverrides.json` — manual editorial corrections and display overrides
- `/src/lib/immichPhotoTypes.ts` — shared TypeScript types for generated photo data
- `/src/lib/photoFilters.ts` — helpers for filtering photos by country, city, tag, type, and featured state
- `/src/components/journey/CountryPage.tsx` — consume generated Immich photo data

Optional future files:
- `/scripts/export-immich-images.ts` — export optimized static images from Immich
- `/public/images/immich/` — generated production-safe image output
- `/server/immich-proxy.js` — optional private development proxy only, not public API exposure

## 4. High-Level Workflow

```mermaid
flowchart LR
  A["Upload photos to Immich"] --> B["Immich extracts metadata"]
  B --> C["Organize with albums and tags"]
  C --> D["Local sync script calls Immich API"]
  D --> E["Generate website photo manifest"]
  E --> F["Apply manual editorial overrides"]
  F --> G["Country and city galleries filter photos"]
  G --> H["Gallery styles render photos"]
```

## 5. Immich Organization Requirements

### Albums

Albums should be used for broad photo groups:
- Country albums, for example `Japan`, `Italy`, `Portugal`.
- Trip albums, for example `Japan 2025`, `Europe Summer 2024`.
- Optional editorial albums, for example `Portfolio Featured`.

Albums are useful for batch syncing and broad ownership, but albums alone are not enough for detailed filtering.

### Tags

Tags should be used for website classification.

Recommended tag pattern:
- `country:japan`
- `city:tokyo`
- `city:kyoto`
- `type:street`
- `type:food`
- `type:landscape`
- `type:portrait`
- `type:architecture`
- `type:detail`
- `featured`
- `hidden`
- `style:scatter`
- `style:stack`

The sync script should prefer explicit tags over inferred metadata when deciding where a photo belongs.

### GPS Metadata

GPS metadata can help infer city and country, but it should not be the only source of truth.

The script can use GPS as a suggestion:
- If a photo has GPS near a visited city, suggest that `citySlug`.
- If a photo has no city tag and GPS is ambiguous, leave it unmatched.
- Unmatched photos should appear in a sync report for manual tagging or override.

## 6. Website Data Model

The site should not directly consume raw Immich API responses. The sync script should normalize Immich assets into a stable shape.

Recommended generated photo shape:

```typescript
type ImmichGalleryPhoto = {
  id: string;
  immichAssetId: string;
  countrySlug?: string;
  citySlug?: string;
  src: string;
  thumbSrc?: string;
  width?: number;
  height?: number;
  takenAt?: string;
  localDateTime?: string;
  latitude?: number;
  longitude?: number;
  cameraMake?: string;
  cameraModel?: string;
  lensModel?: string;
  caption?: string;
  story?: string;
  tags: string[];
  albumNames: string[];
  type?: PhotoType;
  featured?: boolean;
  hidden?: boolean;
};

type PhotoType =
  | "street"
  | "food"
  | "landscape"
  | "portrait"
  | "architecture"
  | "detail"
  | "hotel"
  | "transport"
  | "people"
  | "other";
```

The generated JSON should be deterministic so repeated syncs do not create noisy diffs.

## 7. Manual Override Requirements

Immich metadata will not always match the intended editorial use. The project should support a manual override file.

Recommended override shape:

```json
{
  "asset-id-from-immich": {
    "countrySlug": "japan",
    "citySlug": "tokyo",
    "type": "street",
    "featured": true,
    "caption": "Late crossing in Shibuya.",
    "story": "A quiet frame from a very loud corner.",
    "hidden": false
  }
}
```

Override rules:
- Overrides win over Immich-inferred values.
- `hidden: true` excludes the photo from public gallery output.
- Missing override fields should not erase Immich metadata.
- Invalid city or country slugs should be reported during sync.

## 8. Mapping Requirements

The sync script should map photos to site data in this order:

1. Manual override from `photoOverrides.json`.
2. Explicit Immich tags, such as `city:tokyo`.
3. Album names that clearly match a country or trip.
4. GPS proximity to places in `/src/data/visited.json`.
5. Leave unmatched and report for review.

The script must validate that mapped cities and countries exist in `/src/data/visited.json`.

The script should not create new visited places automatically. Adding a new city or country remains an intentional edit to `visited.json`.

## 9. Image Delivery Requirements

### Development

During local development, the site may use Immich asset URLs or a local proxy if needed.

Development-only behavior:
- Read `IMMICH_URL` from `.env.local`.
- Read `IMMICH_API_KEY` from `.env.local`.
- Never commit real API keys.
- Never expose the API key in browser code.

### Production

The public website should not depend on a private Immich server.

Production-safe options:
- Export optimized images into `/public/images/immich/`.
- Upload optimized images to durable object storage later, such as S3, R2, or Vercel Blob.
- Generate `src` and `thumbSrc` values that point to public-safe image locations.

The production website must not include:
- Immich API keys.
- Private Immich URLs that require authentication.
- Direct browser calls to private Immich APIs.

## 10. Sync Script Requirements

The local sync script should:
- Load environment variables from `.env.local`.
- Connect to Immich with an API key.
- Fetch albums, tags, and matching image assets.
- Fetch detailed metadata for each asset.
- Normalize each asset into `ImmichGalleryPhoto`.
- Apply manual overrides.
- Validate country and city slugs against `visited.json`.
- Write `/src/data/immichPhotos.json`.
- Print a sync summary.

Summary output should include:
- Total assets scanned.
- Total photos exported.
- Total hidden photos skipped.
- Total unmatched photos.
- Invalid country or city references.
- Photos missing dimensions.
- Photos missing usable image URLs.

## 11. Filtering Requirements

Country and city galleries should support filtering by:
- Country.
- City/place.
- Photo type.
- Featured status.
- Tags.
- Date range, optional future enhancement.

Country detail pages should:
- Show photos where `countrySlug` matches the country.
- Group or filter photos by `citySlug`.
- Respect `hidden`.
- Use existing gallery style configuration where possible.

City galleries should:
- Merge generated Immich photos with any existing bundled static city photos.
- Avoid duplicate display if a photo exists in both systems.
- Preserve caption, story, and dimensions for layout.

## 12. Admin Upload Relationship

This workflow does not immediately replace the existing local admin upload feature.

Recommended roles:
- Immich workflow: main long-term photo library and metadata pipeline.
- Existing admin upload: quick local/private additions and experiments.

Future decision:
- Keep both systems and merge photos at render time.
- Or migrate local IndexedDB uploads into Immich and make Immich the only photo source.

## 13. Privacy And Security Requirements

- API keys must stay server-side or local-script-only.
- `.env.local` must remain ignored by git.
- Hidden/private photos must not be exported into public data.
- Face/client photos should be opt-in only if added in a future client section.
- GPS metadata should be reviewed before publishing if exact locations are sensitive.
- The sync script should allow location fields to be stripped in production output if needed.

## 14. Implementation Phases

### Phase 1: Connection Proof Of Concept

Status: planned.

Build a script that:
- Reads `IMMICH_URL` and `IMMICH_API_KEY`.
- Calls the Immich API.
- Fetches a small set of image assets.
- Prints normalized metadata without writing site data.

Acceptance:
- The script can authenticate with Immich.
- At least one asset's date, dimensions, and metadata are visible.
- No secrets are committed.

### Phase 2: Manifest Generation

Status: planned.

Build the first version of `/src/data/immichPhotos.json`.

Acceptance:
- Photos can be mapped to city and country slugs.
- Manual overrides work.
- Invalid mappings are reported.
- Generated JSON is deterministic.

### Phase 3: Country Page Integration

Status: planned.

Update Journey country pages to load generated Immich photos.

Acceptance:
- Country pages show matching Immich photos.
- City filtering works.
- Existing gallery styles still render.
- `npm run build` passes.

### Phase 4: Photo Type Filters

Status: planned.

Add UI and helper logic for filtering by photo type and featured state.

Acceptance:
- Users can filter country galleries by type.
- Featured photos can be highlighted or grouped.
- Empty states are clear and quiet.

### Phase 5: Production Image Export

Status: planned.

Export optimized public images from Immich or sync them into object storage.

Acceptance:
- Production site does not call private Immich APIs.
- Images load from public-safe URLs.
- Thumbnails and display images have reasonable dimensions.
- Large originals are not shipped unnecessarily.

## 15. Open Questions

- Should city assignment rely mostly on Immich tags or GPS proximity?
- Should photo captions live in Immich, `photoOverrides.json`, or both?
- Should photo `type` be manually tagged or inferred later with AI?
- Should exact GPS coordinates be published, rounded, or removed?
- Should exported photos live in `/public/images/immich/` first, or go straight to cloud storage?
- Should Immich albums mirror countries, trips, or both?

## 16. Definition Of Done

The Immich workflow is complete for v1 when:
- Photos can be uploaded and organized in Immich.
- A local script generates a validated website photo manifest.
- Photos map cleanly to existing visited countries and cities.
- Country detail pages can render generated Immich photos.
- Users can filter photos by city and type.
- Private Immich credentials are never exposed to the public website.
- Production images load from public-safe locations.
- `npm run build` passes.
