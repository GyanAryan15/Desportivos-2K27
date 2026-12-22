# Desportivos 2k27

Website for Desportivos 2027, the annual sports fest of LNMIIT Jaipur (29–31 January 2027).
The site is a single page: a 3D running track that you run around, with ten billboards
(Start, The Fest, Aftermovie, Artists, About OC, Gallery, Rulebook, Team, Sponsors, Register).

The layout of this repository follows last year's (`Desportivos-2k26-main`): everything that
gets deployed lives in `Client/`.

## Run it

You need Node.js 18 or newer. There is nothing to install — the project has no npm dependencies.

```
cd Client
npm run dev       # builds and serves http://localhost:5173, rebuilds when you save a file
npm run build     # writes the finished site to Client/dist
npm run preview   # serves Client/dist as it is
```

## Deploy

**Vercel (same as last year):** import the repository, set the Root Directory to `Client`.
`Client/vercel.json` already sets the build command (`npm run build`) and the output folder (`dist`).

**Any other host (Netlify, GitHub Pages, college server):** run `npm run build` and upload the
contents of `Client/dist`. It is a plain static site.

## Before going live

1. **Registration form** — `Client/src/config/site.config.js` still holds the Google Apps Script
   URLs from the 2026 site. Replace them with the 2027 sheet's URLs, otherwise new
   registrations go to last year's sheet.
2. **Rulebooks** — the PDFs in `Client/public/rulebook/` are the 2026 rulebooks. To replace one,
   swap the PDF and its page images in `Client/public/rulebook/pages/` (one `.webp` per page,
   named `<sport>-1.webp`, `<sport>-2.webp`, …).
3. **Sponsors** — three partners (Gaming, Jewellery, Crochet) have no logo yet and show
   "Revealing soon". Add the logo file to `Client/public/img/` and put its path in
   `Client/src/data/sponsors.json`.

## Where things are

```
Client/
├── package.json            scripts: dev, build, preview
├── vercel.json             Vercel settings
├── scripts/
│   ├── build.mjs           puts the page together into dist/
│   └── serve.mjs           local server for dev and preview
├── src/
│   ├── index.html          page shell (title, fonts, meta tags)
│   ├── template.html       track canvas, top bar, stop list, loader, rulebook reader
│   ├── sections/           one file per billboard, 01-start.html … 10-register.html
│   ├── styles/main.css     all styles
│   ├── app.js              the 3D track, controls and all page logic
│   ├── config/site.config.js   form URLs, 3D engine address
│   └── data/               team.json, sponsors.json, rules.json, gallery.json, states.json
└── public/                 copied to the site as-is
    ├── img/                photos, sponsor logos, team pictures
    ├── assets/             Desportivos logo
    ├── rulebook/           rulebook PDFs and their page images
    └── vendor/             React 18.3.1 and the template runtime (do not edit)
```

Common edits:

| To change | Edit |
| --- | --- |
| Team members, roles, Instagram links | `src/data/team.json` |
| Sponsors and their titles | `src/data/sponsors.json` |
| Gallery photos | `src/data/gallery.json` (+ files in `public/img/`) |
| Sports in the rulebook list | `src/data/rules.json` |
| Text on a billboard | the matching file in `src/sections/` |
| Colours, sizes, spacing | `src/styles/main.css` |
| Past artists, fest date, form sports list | near the top of `src/app.js` |

## How the page is put together

`src/index.html` and the files it pulls in contain lines like `<!-- @include sections/08-team.html -->`.
The build replaces each of those lines with that file's contents and writes one `dist/index.html`.
The markup uses a small template syntax (`{{ value }}`, `<sc-for>`, `<sc-if>`) that
`public/vendor/support.js` renders with React in the browser; the values come from `renderVals()`
in `src/app.js`.

## External services

- **three.js r160** is loaded from the jsDelivr CDN (address in `site.config.js`).
- **Fonts** (Big Shoulders Display, Instrument Sans, Yatra One, Space Mono) come from Google Fonts.
- **Registration** posts to Google Apps Script.
- The aftermovie opens on YouTube.

Everything else (React, images, PDFs) is served from this project.
