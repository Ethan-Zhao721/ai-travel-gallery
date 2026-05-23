# Photo Display Style 1 — Stacked Series

## Concept

For photos that belong to the same series (e.g. "window views of a city", "morning light",
"street food"), display them as a physical stack — only the top photo is visible, but 2–3
cards peek out from behind it at slight offsets and rotations, hinting that there are more.

Clicking the stack triggers an animated expansion into a full slideshow.

---

## Resting State (the stack)

- **Top photo**: fully visible, slight drop shadow, subtle rotation (e.g. −1°)
- **Card 2** (behind): peeking out ~8px to the right and bottom, rotated ~+2°, slightly
  darker overlay so it reads as "behind"
- **Card 3** (behind): peeking out ~14px further, rotated ~+3.5°, darker still
- Stack has a hover state: cards fan out slightly more to invite a click
- A small label sits below: `"4 photos · tap to open"` in font-mono small caps

## Triggered State (slideshow)

When the stack is clicked:

1. **Animation**: the stacked cards animate outward (each card flies to its expanded
   position) and the backdrop fades in — duration ~350ms, ease-out
2. **Slideshow view**: full-screen or large modal overlay, one photo at a time
3. **Auto-advance**: moves to the next photo every **2 seconds** (pauses on hover /
   on manual interaction)
4. **Manual navigation**: left / right arrow buttons; also responds to keyboard ← →
5. **Progress indicator**: small dots or a thin progress bar at the bottom showing
   position in the series
6. **Close**: clicking the backdrop or pressing Escape collapses back into the stack
   (reverse animation)

---

## Data Model

A series is a named group of photos with a shared theme:

```ts
type PhotoSeries = {
  id: string;           // e.g. "window-views-london"
  label: string;        // e.g. "Outside my window"
  citySlug: string;
  photos: Photo[];      // ordered — first photo is the top of the stack
};
```

Series can be defined manually in a city's data, or tagged on upload in the admin panel
via the **Display Style** selector (see Admin section below).

---

## Gallery Style System

All available display styles are defined in `src/data/galleryStyles.ts`:

| ID        | Display Name   | Description                                              |
|-----------|----------------|----------------------------------------------------------|
| `organic` | Journal Float  | Photos float at varied sizes and angles (default)        |
| `stack`   | Film Stack     | Stacked like physical prints — click to open a slideshow |

New styles can be added to that file and they will automatically appear in the admin
selector without any other changes.

---

## Admin Integration

When uploading a photo, a **Display Style** card-picker appears below the city selector.
Selecting **Film Stack** tags the photo with `displayStyle: 'stack'` in IndexedDB.

All photos for the same city tagged as `stack` are automatically grouped into one
`PhotoStack` component on the country page. Photos tagged `organic` (or with no tag)
render individually in the Journal Float layout.

The selected style is shown as a pill badge in the **Current uploads** panel so you can
confirm the tag at a glance.

---

## Open questions / future decisions

- Should auto-advance pause permanently once the user manually swipes, or resume after
  a few seconds of inactivity?
- Max stack depth shown visually: 3 cards (currently implemented regardless of series length)
- Touch / swipe support on mobile for the slideshow
- Future: add a **series name** field so multiple stacks per city are possible
  (e.g. "window views" and "street food" as two separate stacks for London)

---

## Status

- [x] Component: `PhotoStack` (`src/components/journey/PhotoStack.tsx`)
- [x] Component: `SeriesSlideshow` (`src/components/journey/SeriesSlideshow.tsx`)
- [x] Gallery style definitions (`src/data/galleryStyles.ts`)
- [x] `displayStyle` field on `StoredPhoto` / `UploadedPhoto`
- [x] Admin: Display Style card-picker on upload form
- [x] CountryPage: routes rendering by `displayStyle` (stack vs organic)
