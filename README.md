# Desportivos 2K27

## 1. Project Overview

This is the official website for **Desportivos 2K27**, the annual sports fest of LNMIIT Jaipur (29–31 January 2027).

The website presents the fest as an interactive single-page experience where visitors can navigate through all fest sections—including the event overview, aftermovie, artists, organising committee, gallery, rulebook, team, sponsors, and registration—and submit individual or team registrations directly online.

## 2. How to Run Locally

Make sure you have **Node.js 18 or newer** installed. This project has no npm dependencies, so you do not need to run `npm install`.

1. **Clone the repository:**

   ```bash
   git clone https://github.com/GyanAryan15/Desportivos-2K27.git
   ```

2. **Enter the project directory:**

   ```bash
   cd Desportivos-2K27/Client
   ```

3. **Start the local development server:**

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173` in your browser. The site automatically rebuilds when source files change.

4. **Build the production version:**

   ```bash
   npm run build
   ```

   The production-ready static files are generated in `Client/dist`.

5. **Preview the production build locally (optional):**

   ```bash
   npm run preview
   ```

## 3. How to Deploy

The repository is preconfigured for **Vercel** via the root `vercel.json` file.

1. Push the repository to GitHub (if you have local changes, commit and push them to your branch first).
2. Log in to [Vercel](https://vercel.com/) and click **Add New → Project**.
3. Import `https://github.com/GyanAryan15/Desportivos-2K27.git`.
4. Confirm the following project settings (do not enable overrides that conflict with `vercel.json`):

   | Setting | Value |
   | --- | --- |
   | **Root Directory** | *(leave blank / repository root)* |
   | **Framework Preset** | `Other` |
   | **Install Command** | *(leave empty — skipped automatically)* |
   | **Build Command** | `node Client/scripts/build.mjs` |
   | **Output Directory** | `Client/dist` |

5. Click **Deploy**.

> **Alternative:** If you prefer setting **Root Directory** to `Client`, the included `Client/vercel.json` uses `npm run build` as the Build Command and `dist` as the Output Directory (which resolves to `Client/dist`).

### SPA Fallback for Section URLs

Both `vercel.json` and `Client/vercel.json` already include a rewrite rule routing all paths (`/(.*)`) to `/index.html`, ensuring direct access and browser refreshes work properly for every section URL (`/`, `/fest`, `/aftermovie`, `/artists`, `/oc`, `/gallery`, `/rulebook`, `/team`, `/sponsors`, and `/register`). Static assets in `Client/dist` continue to be served directly.
