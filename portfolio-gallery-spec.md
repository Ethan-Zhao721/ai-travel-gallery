# Travel Portfolio Gallery — Build Spec

A two-page portfolio site (Home + Journey) showcasing personal travel photography with a warm, editorial aesthetic. Built to feel like a fashion magazine, not a tech demo.

---

## 1. Project Overview

### What this is
A personal portfolio website that displays the breadth of my travel (60+ cities across 12+ countries) and the depth of selected stories. Photo-first, story-supported, designed to feel like a thoughtful travel diary.

### Requirements documentation structure
- This file is the high-level project functional requirements document. It should explain the full product direction, primary pages, design rules, core data model, and definition of done.
- Each major feature should have its own detailed requirements file when it becomes complex enough to need implementation notes.
- Feature-level requirements files must include both the desired behavior and the implementation status so it is clear what is planned, what exists, and what still needs work.
- Current feature-level requirements:
  - `/photo-upload-requirements.md` — admin photo upload, local image processing, IndexedDB storage, and Journey modal integration
  - `/photo-gallery-styles-requirements.md` — country photo display styles, including organic, stack, and scatter/moodboard layouts

### Pages
- **Home** — hero with intro, brief about-me, link to Journey
- **Journey** — the main gallery experience (footprint + featured cities)
- **Country detail** — visited country page with visited cities and matching gallery content
- **Admin** — local/private photo upload panel

### Out of scope (for now)
- Tour booking system
- Blog / Tips section
- Payments
- Multi-language
- in the future I might adding some photos with my clients that would be a different section

These will be added in later phases. Build with future expansion in mind, but don't implement them.

---

## 2. Tech Stack

- **Framework:** React with Create React App and TypeScript
- **Routing:** React Router
- **Styling:** Tailwind CSS
- **Animation:** Framer Motion
- **Map rendering:** D3 geo projection with TopoJSON world data
- **Local upload storage:** IndexedDB through `idb`
- **Components:** Custom React components
- **Image optimization:** Client-side canvas resizing for admin uploads; bundled static images for shipped gallery content
- **Hosting:** Vercel
- **Image storage (initially):** Local `/public/images/` folder for bundled photos and browser-local IndexedDB for admin uploads. Move to durable cloud object storage in a later phase.
- **Data source (initially):** `/data/visited.json` drives the Journey footprint map, counts, and city ledger. Typed city story/photo content can remain in `/data/cities.ts` until it moves to a database later.

### Why this stack
- TypeScript prevents data shape errors when wiring photos to cities
- Tailwind keeps the design system consistent
- Framer Motion handles the smooth modal open/close + scroll animations
- IndexedDB supports larger local image blobs than `localStorage`

---

## 3. Design System

### Aesthetic direction
**Warm & playful editorial.** Think *Cereal* magazine meets a personal travel diary. Terracotta and cream tones, hand-drawn touches, generous whitespace, serif typography for headings and body, monospace for small metadata.

### Color palette

```css
--cream-bg: #FAF6F0;        /* page background */
--cream-card: #FFFBF4;      /* card / surface */
--sand: #F5E9D9;            /* secondary surface (map background) */
--sand-deep: #E8D5B7;       /* tertiary surface, borders */
--terracotta: #D85A30;      /* primary accent (map pins, dividers) */
--rust: #993C1D;            /* labels, captions, eyebrow text */
--ink: #4A1B0C;             /* headings, body emphasis */
--ink-soft: #5F5E5A;        /* body text */
--ink-muted: #888780;       /* secondary metadata */
```

### Typography

- **Display / Headings:** A warm serif — recommended: `Cormorant Garamond`, `Fraunces`, or `EB Garamond`. Pick one and commit.
- **Body:** Same serif at smaller sizes (helps maintain editorial feel)
- **Metadata / Captions:** A monospace — recommended: `JetBrains Mono` or `IBM Plex Mono`
- **Eyebrow text:** Same monospace, all caps, 2-3px letter-spacing

### Typography scale
- H1: 32-36px, serif, 400 weight, line-height 1.1
- H2: 24-28px, serif, 400 weight
- H3: 18-20px, serif, 400 weight
- Body: 14-15px, serif, line-height 1.65-1.75
- Eyebrow / metadata: 10-11px, monospace, letter-spacing 2-3px, uppercase
- Caption (photo): 10px, monospace, --ink-muted

### Layout principles
- **Generous whitespace** — never crowd elements
- **Italic serif for emotional moments** (taglines, subtitles, story text)
- **Dashed dividers** (`border-dashed`) for hand-drawn feel
- **Border-radius:** 8px for cards, 12px for larger panels
- **No drop shadows.** Use 0.5px borders in --sand-deep for separation.
- **No gradients.** Flat color surfaces only.

### Decorative motifs
- Em-dash prefix on section labels: `— THE GALLERY`
- Italic serif subtitles in --rust
- Small monospace metadata in --ink-muted
- Dashed lines for "ticket stub" / "scrapbook" feel

---

## 4. Site Structure

```
/                    → Home page
/journey             → Gallery page (main experience)
/journey/country/:countrySlug → Visited country detail page
/admin               → Private/local admin photo upload page
/about               → Optional, can be a section on Home for v1
```

### Navigation
Simple top bar, persistent across pages:
- Left: site name in serif
- Right: `HOME · JOURNEY · ABOUT` in monospace small caps

No hamburger menu needed — only 2-3 links.

---

## 5. Home Page

Keep it short. One viewport-ish in height.

### Sections
1. **Hero**
   - Large serif headline (e.g., "Wandering, slowly.")
   - Italic subtitle (e.g., "A photographer, a guide, a few good stories.")
   - One feature photo (full-width, aspect 16:9 or similar)
   - Subtle scroll cue

2. **Intro paragraph**
   - 2-3 sentences about who I am
   - "Read the journey →" link to /journey

3. **Featured snapshots strip** (optional)
   - 3-4 thumbnail photos from featured cities
   - Hover → reveals city name

That's it. No long bio, no testimonials, no CTAs yet. Home is a doorway, not a destination.

---

## 6. Journey Page (the main build)

This is the centerpiece. Goal: fit in roughly 2 screens of vertical scroll.

### Page structure (top to bottom)

```
┌──────────────────────────────────────────┐
│ Top nav                                  │
├──────────────────────────────────────────┤
│ Page title + italic subtitle             │
│ Inline stats: 67 cities · 12 countries…  │
├──────────────────────────────────────────┤
│                                          │
│      [ Stylized SVG world map ]          │
│      (dots for every city, rings for     │
│       featured cities)                   │
│                                          │
├──────────────────────────────────────────┤
│ ↓ See every city (full ledger)           │
│   (collapsed accordion)                  │
├──────────────────────────────────────────┤
│ — FEATURED JOURNEYS                      │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐             │
│ │ Img│ │ Img│ │ Img│ │ Img│             │
│ └────┘ └────┘ └────┘ └────┘             │
│ ┌────┐ ┌────┐ ┌────┐ ┌────┐             │
│ │ Img│ │ Img│ │ Img│ │ Img│             │
│ └────┘ └────┘ └────┘ └────┘             │
└──────────────────────────────────────────┘
```

### 6.1 Page header
- Eyebrow: `— A DECADE OF WANDERING`
- H1: `Everywhere I've been` (or similar — make configurable)
- Italic subtitle line containing the stats: `67 cities · 12 countries · 4 continents · since 2014`
- Stats are computed dynamically from the data, not hardcoded
- Header and footprint map share one continuous full-width warm sand band with no gap, label bar, or card boundary between them

### 6.2 Footprint map (SVG, custom-built)

A stylized, hand-drawn world map in SVG.

**Visual style:**
- Country silhouettes use quiet fills and fine warm strokes
- Visited countries carry a lighter fill and stronger stroke than the world base
- City pins use --terracotta so the visited footprint stays dominant
- Background of the map container blends into the Journey header band without separate rounded-card padding
- Start with the full world map visible so the travel footprint reads in geographic context
- Render the world as clean filled country silhouettes with faint country outlines
- Light up visited country silhouettes with a warmer fill and stronger stroke behind the marker circles
- Read visited countries from `/data/visited.json` and render one glowing country-level circle per visited country
- Size country circles with a capped population-weighted scale so large-population countries can stand out while smaller European countries stay compact
- Country circles stay filled and use centered compact country labels; city counts stay in tooltip and country pages
- Alaska renders as its own small highlighted state marker on the world map and links to the United States detail page
- Clicking a visited country circle navigates to that country's Journey detail page
- Antarctic and Antarctic territory shapes stay excluded so the world map does not waste vertical space

**Dots:**
- Country marker positions are computed from the average `[longitude, latitude]` of that country's visited cities in `/data/visited.json`
- The map must not add fallback or sample city pins from `/data/cities.ts`
- City-level dots are not shown on the overview map; city lists live on the country detail page

**Interactivity:**
- Hover on a visited country circle -> tooltip showing country name and city count
- Hover on a country circle -> subtle glow/scale response
- Respect reduced-motion preferences for the glow animation
- Click a visited country circle -> open `/journey/country/:countrySlug`

**Country detail page:**
- `/journey/country/:countrySlug` is generated from visited countries in `/data/visited.json`
- The page lists every visited city for that country
- The page shows a photo gallery using matching city photo data from `/data/cities.ts` when available
- Countries without matching photo data still show their visited city list and a quiet empty-gallery state
- Country gallery display styles are documented in `/photo-gallery-styles-requirements.md`

**Map dimensions:**
- ViewBox uses a vertically cropped world strip, roughly `0 36 720 235`, so unused polar/bottom space does not dominate the footprint map row and Alaska has breathing room
- Fit the world with a slight zoom-in crop so countries read larger inside the map strip
- The map SVG sits flush in the band with no separate map heading, padding, or inline SVG baseline gap
- Fade the top and bottom crop edges of the land shapes so the map dissolves into the sand band instead of looking hard-cut
- Let the footprint map card break out to the full viewport row while the rest of the Journey page keeps its readable content width
- Keep panel and projection padding compact so the world map can render large inside the footprint card
- Fit the world overview and active continent to the same SVG panel instead of hand-placing regional collage slots
- Give a focused continent enough projection space that dense visited regions like Europe remain readable

**Implementation note:**
The map should be a React component. Parse `/data/visited.json` once through a typed helper so the Footprint map, Journey stats, and ledger share the same visited-place source.
Journey country totals, ledger groups, and map markers only count countries that contain at least one visited city.

**Current visited data additions:**
- China includes Chengdu, Shenyang, Beijing, Shanghai, Xian, and Guangzhou in `/data/visited.json`
- China includes Chongqing, Nanchang, Hong Kong, and Macau in `/data/visited.json`
- United States is currently represented at the state level only in `/data/visited.json`: Arizona, Pennsylvania, Virginia, California, Utah, Florida, Arkansas, Texas, Nevada, Tennessee, Alaska, Missouri, Wyoming, New Mexico, Massachusetts, and Rhode Island
- Shenyang, Arizona, Pennsylvania, and London are starred visited places

### 6.3 Ledger (collapsible)

A collapsed accordion below the map. Closed by default.

**Closed state:**
- Single row, --cream-card background, 0.5px border
- Left: italic serif "↓ See every city (the full ledger)"
- Right: monospace count summary: `CN 40 · US 18 · INTL 9`

**Open state:**
- 3-column grid (responsive: 1 column on mobile)
- One column per country group (configurable groupings)
- Each column:
  - Italic serif label in --rust: `CHINA · 40+`
  - List of cities in monospace, --ink-soft
  - Featured cities subtly highlighted (could be a small dot icon, slightly bolder, or in --ink)
- Click a featured city → opens its modal

### 6.4 Featured cities grid

A grid of city cards. This is the main entry point to the stories.

**Grid:**
- 4 columns on desktop
- 3 columns on tablet
- 2 columns on mobile (small)
- Gap: 12px

**Card structure (per city):**
- Cover photo, aspect-ratio 4:5, rounded 8px
- Below image:
  - City name in serif, --ink, 13px
  - Metadata line in monospace 10px --rust: `CN · 2024 · 8 photos`

**Card interaction:**
- Hover: subtle scale (1.02) or slight lift (translateY -2px)
- Click anywhere on card → opens city modal
- Smooth Framer Motion transition

---

## 7. City Modal (the most important piece)

When user clicks a featured city card or featured map pin, a modal opens.

### Modal mechanics
- Backdrop: `rgba(74, 27, 12, 0.35)` — semi-transparent --ink tone
- Click backdrop OR ✕ button OR Escape key → closes modal
- Modal panel: --cream-bg, rounded 12px, max-width 620px, max-height 90vh
- Internal scroll within the modal (modal itself doesn't grow the page)
- Smooth open/close animation (Framer Motion, 200-300ms)
- Body scroll locked when modal open

### Modal layout: three modes

The modal auto-selects a layout mode based on the city's photo data.

**Mode 1 — STORIES ONLY**
- Triggered when: 1-4 photos AND every photo has a `story` field
- Layout: City header → photos rendered as story blocks (no gallery row)
- Use when the city has a few cherished photos worth talking about

**Mode 2 — GALLERY ONLY**
- Triggered when: 5+ photos AND no photo has a `story` field
- Layout: City header → horizontal gallery row only
- Use when the city is pure photo showcase

**Mode 3 — GALLERY + STORIES (full treatment)**
- Triggered when: 5+ photos AND at least one photo has a `story` field
- Layout: City header → horizontal gallery → "— behind a few of them —" divider → story photos
- Use for cities with both breadth and depth

**Override option:**
- Each city has an optional `mode: 'stories' | 'gallery' | 'full' | 'auto'` field
- Default is `'auto'`. Setting any other value forces that mode regardless of photo count.

### Modal structure (top to bottom)

**A. Close bar**
- Top of modal, small height
- Left: monospace metadata `PORTUGAL · 2022`
- Right: ✕ close icon, --rust

**B. City header**
- Italic serif tagline in --rust, 13px (e.g., "a city that sings in tile")
- H2 city name in serif, 28-32px, --ink
- 1-3 sentence overview paragraph in serif, --ink-soft, 13-14px

**C. Gallery row (Modes 2 & 3 only)**

Horizontal-scrolling photo strip.

- Label line: left `— THE GALLERY · 12 PHOTOS`, right italic `scroll →`
- Scroll container: `overflow-x: auto`, padding for breathing room
- Photos arranged in a flex row with `width: max-content`
- **Each photo: fixed HEIGHT (220px desktop, 180px tablet, 160px mobile), NATURAL WIDTH**
  - Width = (natural_width / natural_height) × fixed_height
  - This preserves the original aspect ratio without cropping
  - Use an image element or project image component with fixed height and natural computed width
- Gap between photos: 10px
- Border-radius: 8px on each photo
- Below each photo: monospace 10px caption in --ink-muted

**Click a gallery photo → opens lightbox** (see section 8)

**D. Divider (Mode 3 only)**
- Centered italic serif text: `— behind a few of them —`
- Padding above and below

**E. Story photos (Modes 1 & 3)**

Each photo with a `story` field gets rendered here as a story block.

**Layout depends on photo orientation:**

For each story photo, read its aspect ratio (`naturalWidth / naturalHeight`):

- **Landscape (ratio > 1, e.g., 4:3, 16:9, 3:2):**
  - Photo on top, full width of modal content area
  - Caption/story paragraph below, italic serif, 13.5-14px, --ink, line-height 1.7
  
- **Square (ratio ≈ 1):**
  - Treat as landscape (photo on top, text below)

- **Portrait (ratio < 1, e.g., 3:4, 2:3):**
  - Two-column layout: photo on one side (~180-220px wide), story on the other
  - **Alternate sides:** 1st portrait story photo → photo LEFT / text RIGHT; 2nd → photo RIGHT / text LEFT; 3rd → LEFT again, etc.
  - Track the alternation across the whole story list for that city, not just portraits
  - Use `align-items: start` on the grid
  - Add a small monospace meta line below the story text if useful

Between story blocks: 28-32px vertical gap. Optionally a 0.5px --sand-deep divider line between them.

**F. End marker**
- 0.5px dashed --sand-deep top border
- Centered italic serif: `— end of chapter —`

### Modal behaviors summary
| Action | Result |
|---|---|
| Click featured card | Open modal for that city |
| Click featured map pin | Open modal for that city |
| Click ✕ | Close modal |
| Click backdrop outside modal | Close modal |
| Press Escape | Close modal |
| Click gallery photo | Open lightbox (full screen photo view) |
| Click story photo | Open lightbox |
| Scroll inside modal | Modal content scrolls, page below stays still |

---

## 8. Lightbox (full-screen photo view)

Clicking any photo in the modal opens a lightbox.

- Full viewport, near-black backdrop (`rgba(20, 10, 5, 0.92)`)
- Single photo centered, max 90% width and 90% height
- Photo preserves natural aspect ratio (no crop)
- Below photo: monospace caption + (if present) italic serif story text
- ✕ close button top-right
- Arrow keys / on-screen arrows navigate between photos in the same city
- Escape closes lightbox (returns to modal, modal still open)

---

## 9. Data Model

All city and photo data lives in `/data/cities.ts` for v1.
Photo upload requirements and current browser-local upload behavior are documented in `/photo-upload-requirements.md`.

```typescript
export type Photo = {
  src: string;              // path under /public/images/
  alt: string;              // accessibility alt text
  caption?: string;         // short 1-line caption shown in gallery
  story?: string;           // longer paragraph; presence triggers story section
  width: number;            // natural width in px (for aspect ratio)
  height: number;           // natural height in px
};

export type City = {
  slug: string;             // unique id, used for URLs/anchors
  name: string;             // display name e.g. "Lisbon"
  country: string;          // full country name e.g. "Portugal"
  countryCode: string;      // ISO code e.g. "PT"
  year: number;             // year visited
  featured: boolean;        // shows in story/photo feature surfaces
  tagline?: string;         // italic subtitle in modal
  overview?: string;        // 1-3 sentence intro paragraph
  coverPhotoIndex?: number; // which photo to use as the card cover (default 0)
  mode?: 'auto' | 'stories' | 'gallery' | 'full';  // default 'auto'
  photos: Photo[];
};

export const cities: City[] = [
  // ... entries
];
```

### Computed stats (don't hardcode)
At build time, compute and expose:
- Total cities (= `cities.length`)
- Total countries (= unique `countryCode` count)
- Years active (= current year minus earliest `year`)
- Earliest year (= min `year`)

These power the inline stats line on the Journey page.

### Country groupings for the ledger
Group cities into 3 columns. Configurable, but a sensible default:
- Column 1: China cities (countryCode === 'CN')
- Column 2: US cities (countryCode === 'US')
- Column 3: Everything else (sorted by country)

### Image dimensions
For every photo, the `width` and `height` fields are REQUIRED. They drive aspect-ratio layout in galleries/stories and keep mixed-orientation photos from cropping unexpectedly. Use a simple script to read image dimensions on add.
Admin-uploaded photos must also store `width` and `height` when saved so city modal thumbnails preserve their natural aspect ratio.

---

## 10. Responsive Behavior

### Breakpoints
- Mobile: < 640px
- Tablet: 640-1024px
- Desktop: > 1024px

### Specific responsive rules

**Featured grid:**
- Desktop: 4 columns
- Tablet: 3 columns
- Mobile: 2 columns

**Gallery row (in modal):**
- Photo height: 220px desktop / 180px tablet / 160px mobile
- Horizontal scroll works the same on all sizes
- On mobile, swipe gesture is native

**Story blocks (in modal):**
- Portrait stories on mobile: stack vertically (photo on top, text below) — no side-by-side
- Landscape stories: same vertical stack on all sizes
- Padding shrinks on mobile (24px → 16px)

**Ledger:**
- Desktop / tablet: 3 columns
- Mobile: 1 column, stacked

**Map:**
- Scales with `width: 100%, height: auto` — works at all sizes
- Tooltip behavior on mobile: tap to show name, tap again to open modal
- Consider: simpler interaction on mobile, since pins are small

**Modal:**
- Desktop: max-width 620px, centered
- Mobile: full width with small margin, max-height 95vh

**Typography:**
- H1 scales: 36px desktop → 32px tablet → 28px mobile
- Body text stays 14-15px across all sizes (readability)

---

## 11. Performance & Image Handling

### Image optimization
- Use client-side resized display images for admin uploads where available
- Bundled static photos must include dimensions so the UI can preserve aspect ratio
- Photos in featured grid: `loading="eager"` for above-fold, `loading="lazy"` for rest
- Photos in modal gallery: `loading="lazy"` (modal isn't open yet on page load)

### Image source structure
```
/public/images/
  /lisbon/
    cover.jpg
    01-alfama-tile.jpg
    02-tram-28.jpg
    ...
  /chengdu/
    cover.jpg
    01-teahouse.jpg
    ...
```

Convention: lowercase, hyphenated, prefixed with order number.

### Lazy-load the modal content
The city modals shouldn't render until opened. Use dynamic imports or conditional rendering. Only the featured grid's cover photos load on initial page visit.

### Map performance
The SVG map is inline (not an external file). Dots are simple `<circle>` elements. Should be lightweight even with 100+ dots.

---

## 12. Animations & Interactions

Keep animations elegant and minimal. They should feel like the page is breathing, not performing.

### On page load (Journey page)
- Stagger-fade-in: header (delay 0) → map (delay 100ms) → ledger row (delay 200ms) → featured grid cards (delay 300ms, then 50ms between each card)
- Each element fades in + slight Y translate (8-12px) over 400ms

### On card hover (featured grid)
- Scale to 1.02 OR translateY(-2px)
- Transition: 200ms ease-out
- Cursor: pointer

### Modal open/close
- Backdrop fades in over 200ms
- Modal panel: scale from 0.96 to 1.0, opacity 0 to 1, over 250ms with ease-out
- Reverse on close

### Gallery horizontal scroll
- Native smooth scrolling (CSS `scroll-behavior: smooth`)
- On mobile: native touch swipe
- Optional: subtle scroll-snap to photo edges

### Map pin hover
- Featured pin: ring scales from 6px to 8px radius over 150ms
- Tooltip fades in with slight Y translate

### Don't add
- Parallax on scroll (too trendy for this aesthetic)
- Heavy entrance animations on every section
- Hover effects on non-interactive elements

---

## 13. Accessibility

- All images have `alt` text (the `Photo.alt` field)
- Modal is a proper dialog with `role="dialog"`, `aria-modal="true"`
- Focus trap inside modal when open; return focus to triggering card on close
- Keyboard navigation: Tab through cards, Enter/Space to open modal, Escape to close
- Map pins are buttons with `aria-label="View [city name]"`
- Color contrast meets WCAG AA (--ink-soft on --cream-bg passes; verify --ink-muted)
- Respect `prefers-reduced-motion`: disable Framer Motion animations, use instant transitions

---

## 14. File Structure

```
/src
  /App.tsx                    → React Router routes
  /index.tsx                  → BrowserRouter entry point
  /index.css                  → Tailwind + CSS variables

  /components
  /nav/TopNav.tsx
  /home/Hero.tsx
  /home/Intro.tsx
  /home/FeaturedStrip.tsx
  /journey/PageHeader.tsx
  /journey/StatsLine.tsx
  /journey/FootprintMap.tsx
  /journey/Ledger.tsx
  /journey/FeaturedGrid.tsx
  /journey/CityCard.tsx
  /journey/CityModal.tsx
  /journey/GalleryRow.tsx
  /journey/StoryBlock.tsx
  /journey/Lightbox.tsx
  /admin/AdminPage.tsx

  /data
  /cities.ts                  → all city + photo data
  /visited.json               → visited countries, cities/places, coordinates, starred flags
  /site.ts                    → site name, tagline, nav links

  /lib
  /computeStats.ts            → derive stats from cities array
  /modeForCity.ts             → decide which modal mode to use
  /groupForLedger.ts          → group cities for the ledger columns
  /visitedPlaces.ts           → parse visited JSON into shared Journey data
  /countryRoutes.ts           → country slug helpers
  /uploadedPhotos.ts          → IndexedDB upload storage helpers
  /imageUtils.ts              → client image resizing

/public
  /images/[city-slug]/...

  /types
  /index.ts                   → City, Photo types (re-export from data/cities.ts)

/server
  /presign.js                 → experimental S3 presign endpoint for future durable uploads
```

---

## 15. Build Order (suggested)

Do it in this order — each step gives you something visible:

1. **Set up the project**
   - React + TypeScript + Tailwind + Framer Motion + React Router
   - Pick & install fonts (Cormorant Garamond + JetBrains Mono are good defaults)
   - Set up CSS variables in `index.css`
   - Build the TopNav and basic layout

2. **Seed data**
   - Create `/data/cities.ts` with 3-4 example cities (real or placeholder)
   - Include at least one of each: stories-only city, gallery-only city, full-mode city
   - Use placeholder images for now

3. **Home page**
   - Hero, Intro
   - Get the typography and color palette feeling right here first

4. **Journey page — skeleton**
   - Page header with computed stats line
   - Stub components for map, ledger, featured grid (no styling yet)

5. **Featured grid + cards**
   - Build the grid of city cards
   - Wire data through
   - Add hover effects

6. **City modal — basic shell**
   - Click card → open modal with header + close button
   - Wire the open/close mechanics
   - Focus trap + escape key

7. **Gallery row inside modal**
   - Implement fixed-height / natural-width horizontal scroll
   - Test with mixed orientation photos

8. **Story blocks inside modal**
   - Detect orientation per photo
   - Implement landscape (text below) and portrait (text beside) layouts
   - Implement alternating sides for portraits

9. **Modal mode logic**
   - Implement the `modeForCity` helper
   - Make sure all three modes render correctly

10. **Footprint SVG map**
    - Build the SVG with visited country outlines
    - Render visited-place dots from `/data/visited.json` coordinates
    - Keep map counts and Journey ledger on the same JSON source
    - Do not add fallback Journey pins from story/photo city data

11. **Ledger accordion**
    - Build the closed/open states
    - Group cities into columns
    - Wire featured city clicks to modals

12. **Lightbox**
    - Click a photo inside modal → opens lightbox
    - Arrow nav between photos in same city

13. **Responsive polish**
    - Test at mobile, tablet, desktop
    - Adjust photo heights, grid columns, modal padding

14. **Animations**
    - Stagger-fade page load
    - Modal open/close
    - Card hovers

15. **Performance pass**
   - Lazy-load modal content
   - Verify image dimensions and display sizes are correct
   - Lighthouse audit

16. **Real content**
    - Replace placeholder cities and photos with real ones
    - Hand-place `mapCoords` for each city on the SVG map

---

## 16. Things To Get Right (the make-or-break details)

- **No cropping. Ever.** Photos display in their natural aspect ratio. Fix height in the gallery row, let width be whatever it needs.
- **Fonts matter.** Don't default to Inter / Arial. Pick a real serif and commit.
- **The map is hand-drawn vibe, not Google Maps.** Don't import Mapbox. Don't use real lat/long. Hand-place dots.
- **The modal should feel like opening a chapter** — calm transition, generous padding inside, content scrolls smoothly.
- **Alternate sides for portrait stories** — track which side the LAST portrait story used and flip for the next one. Keeps the rhythm editorial.
- **Captions are sacred** — short, monospace, all lowercase, like a margin note.
- **Stories are intimate** — italic serif, like handwriting given typeface form.
- **The ledger is a footprint, not a brag** — let unphotographed cities sit there in honest typography. The volume is the impact.

---

## 17. What's NOT in this build but in the future

For clarity, do not add:
- Database (Supabase / Postgres) — use TS file for now
- Production authentication beyond the current local admin guard
- Booking system / Stripe / payments
- Email
- Blog or tips section
- Analytics (will add later)
- Multi-language support
- Real interactive maps (no Mapbox / Google Maps)
- Social sharing buttons
- Comments

These come in Phase 2 and beyond.

---

## 18. Definition of Done (for this phase)

- Home page loads, looks intentional, feels warm and editorial
- Journey page shows stats, map, ledger, and featured grid
- All three modal modes render correctly with real or placeholder data
- Mixed-orientation photos display without cropping in both gallery row and story section
- Portrait story photos alternate sides
- Mobile and desktop both feel polished
- Modal opens/closes smoothly with keyboard and click controls
- No console errors, no layout shifts, Lighthouse > 90 on Performance and Accessibility
- After each requested code change is complete, update this spec with the new or changed requirements before considering the request finished

---

*End of spec.*
