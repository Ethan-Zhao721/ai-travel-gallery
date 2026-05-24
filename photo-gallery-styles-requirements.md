# Photo Gallery Styles Requirements

## 1. Feature Summary

Country detail pages can present city photos in different editorial display styles instead of using one traditional grid everywhere.

Current implementation status: **partially implemented**.

## 2. Source Files

Primary implementation files:
- `/src/components/journey/CountryPage.tsx`
- `/src/components/journey/ScatterGallery.tsx`
- `/src/components/journey/PhotoStack.tsx`
- `/src/components/journey/SeriesSlideshow.tsx`
- `/src/components/journey/DriftGallery.tsx`
- `/src/data/galleryStyles.ts`
- `/src/data/cityStyles.json`

## 3. Style Selection Requirements

### Requirements
- Each city can have a gallery display style.
- Style configuration should be data-driven so visual direction can change without rewriting `CountryPage`.
- Unknown or missing style values should fall back to a safe default.

### Implemented So Far
- `galleryStyles.ts` defines selectable styles.
- `cityStyles.json` maps city slugs to style ids.
- `CountryPage` reads a city's style and renders the matching presentation.
- Missing city style falls back to `organic`.

### Not Yet Implemented
- Admin UI for changing a city's style.
- Per-photo style override in the public gallery.
- Validation for invalid style ids in `cityStyles.json`.

## 4. Active Styles

### Journal Float (`organic`)

Requirements:
- Show individual photos as an editorial journal layout.
- Use asymmetric left/right/full-width placement.
- Preserve generous spacing and a quiet magazine feel.
- Show caption/story text beside or below the photo.

Implemented so far:
- `CountryPage` renders organic photos as individual editorial items.
- Photos rotate subtly and vary in width/side placement.
- Captions and stories render next to the image when available.

### Film Stack (`stack`)

Requirements:
- Group photos from the same city into a stacked physical-print layout.
- Hover should make the stack feel tactile.
- Click should open a slideshow for that city group.

Implemented so far:
- `PhotoStack` renders up to three visible stacked cards.
- Hover shifts stack layers and increases shadow.
- Click opens `SeriesSlideshow`.
- Slideshow supports auto-advance, arrows, dots, and Escape close.

### Mood Board (`scatter`)

Requirements:
- Use a modern luxury editorial-style freeform floating layout instead of a grid.
- Use a clean white background with generous negative space.
- Place images organically with absolute positioning.
- Vary image sizes and allow intentional overlapping layers.
- Animate images with gentle floating motion.
- Add a subtle parallax-style movement across the full canvas.
- Hover should enlarge the image slightly and bring it to the front.
- Images should be draggable/floating cards.
- Clicking an image should open an immersive fullscreen preview.
- Transitions should feel soft, premium, and fluid.
- The layout should be responsive for desktop and mobile.
- Images should lazy-load.

Implemented so far:
- `ScatterGallery` renders a full-viewport-width white editorial canvas.
- Image placement is dynamically generated from seeded random values so layout feels organic but remains stable.
- Photos use varied sizes, rotations, absolute positioning, and overlapping z-index layers.
- Photos gently float using Framer Motion.
- Photos use visible, medium-speed floating motion so the layout feels alive without needing the user to stare at it.
- The full canvas has a visible scroll-linked vertical motion.
- Hover noticeably scales and lifts the photo, softens rotation, increases shadow/saturation, and raises z-index.
- Photos are draggable.
- Click opens a fullscreen white preview with caption/story metadata.
- Images use `loading="lazy"`.
- Mobile uses smaller responsive card widths.

Not yet implemented:
- GSAP animation layer.
- Lenis smooth scrolling.
- True inertia scrolling library integration.
- Pinch/gesture controls in fullscreen preview.
- Keyboard next/previous navigation inside Scatter fullscreen preview.
- Persisted drag positions.

## 5. Experimental Styles

### Slow Drift (`drift`)

Requirements:
- Show photos in continuous horizontal drifting rows.
- Hover should pause and enlarge a photo.

Implemented so far:
- `DriftGallery` component exists.
- It is not active in `galleryStyles.ts`.
- It is not wired into `CountryPage`.

## 6. Non-Functional Requirements

- Gallery styles should remain performant with many photos.
- Motion should feel calm and editorial, not noisy.
- Photos should keep natural proportions unless a specific style intentionally uses a cropped print/card treatment.
- Styles should stay visually aligned with the portfolio's warm editorial identity.
- Interactive photos must remain accessible through buttons or keyboard where practical.

## 7. Acceptance Checklist

The Mood Board style is acceptable when:
- A city configured as `scatter` renders the floating white-canvas layout.
- Photos are not arranged as a strict grid.
- Photos vary in size, position, rotation, and layer order.
- Hover brings a photo forward and enlarges it smoothly.
- Photos can be dragged.
- Clicking a photo opens fullscreen preview.
- Fullscreen preview closes cleanly.
- Layout works on desktop and mobile widths.
- `npm run build` passes.

## 8. Future Work

Recommended next steps:
- Add keyboard navigation to Scatter fullscreen preview.
- Add a visible style picker in the admin page.
- Add style previews to the admin page.
- Decide whether to install GSAP and Lenis or keep Framer Motion only.
- Wire `drift` as an optional style if it still fits the design.
- Add tests for style fallback and gallery rendering.
