# TIME MUSEUM — A Journey Through Human Innovation

A real-time 3D digital museum built for the **Brandak challenge**.
Visitors walk through a classical **Museum of the Past**, open a monumental **Time Portal**, cross an interactive time stream, and arrive in a sky-high **Museum of the Future** — then can return to the past the same way.

Everything (architecture, 25 exhibits, lighting, the portal and the time tunnel) is generated live with Three.js. There is no video, no slideshow and no chatbot.

## What's inside

| | |
|---|---|
| **Museum of the Past** | 5 halls (Computing · Communication · Transport · Medicine & Science · Astronomy & Space), 15 procedurally modelled, animated exhibits, each with documented facts and linked sources |
| **Time Portal** | a bronze-and-light door built into the end of the gallery: rings charge, the leaves swing open, the camera flies through |
| **Time tunnel** | real-time shader tunnel; the year counter runs 2026 → 2060 (or back to 1440); steer with the pointer, hold / Space to accelerate |
| **Museum of the Future** | glass rotunda above a night city: AI, robotics, smart cities, mobility, biotech, clean energy, quantum computing and space — 10 imagined concepts, each with a "reality check" and a readiness score |
| **Info cards** | date, place, people, why it matters, did-you-know, sources; previous/next; drag to rotate the object |
| **Navigation** | WASD/ZQSD/arrows + drag (desktop), joystick + drag (touch), Halls menu, Collection (searchable catalogue), deep links `#/past/eniac` |
| **Languages** | Arabic (RTL), French, English — UI *and* every 3D label/plaque |
| **Sharing** | share cards (1080×1350) with a live snapshot of the exhibit, download / native share / copy link; OG preview image |
| **About** | project, mission, team, Brandak integration |

## Brandak assets

All visual assets live in [`public/brandak/`](public/brandak) and are listed in [`manifest.json`](public/brandak/manifest.json): welcome illustration, emblem/favicon, 35-icon sprite, help-screen illustrations, share-card frame and the OG image.
**To use the official Brandak pack, replace each file with the official file of the same name.** No code change is needed.
`brandak-src/og-image.html` is the source used to render `og-image.png`.

## Development

```bash
npm install
npm run dev
```

```bash
npm run build
```

The output in `dist/` is a static site (works on Vercel, Netlify, GitHub Pages…).

## Editing content

- Exhibits: `src/content/exhibitsPast.ts`, `src/content/exhibitsFuture.ts`
- Halls: `src/content/halls.ts`
- Team (About page): `src/content/team.ts`
- UI strings (EN/FR/AR): `src/i18n/strings.ts`
- 3D models: `src/engine/models/` · worlds: `src/engine/worldPast.ts`, `src/engine/worldFuture.ts`

## Performance

- The welcome screen loads first; Three.js and the engine are lazy-loaded behind it, and the future wing is built in the background before you reach the portal.
- No 3D model or texture downloads: all geometry and textures are procedural (≈ 170 KB gzipped JS for three.js + engine).
- Adaptive quality: pixel ratio drops automatically if the frame rate is low; bloom is disabled on very slow devices.
- Without WebGL, the site falls back to the full catalogue with all information cards.
