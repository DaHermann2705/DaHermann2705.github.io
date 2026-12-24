# Ein kleines Winterabenteuer

Mobile-first personal gift website for Christmas 2026, built with React, TypeScript, Vite, Tailwind CSS and GSAP ScrollTrigger. The site is entirely static; images and fonts are bundled locally.

## Starten

Node.js 24 LTS (or any Node version supported by Vite 7) and npm:

```bash
npm ci
npm run dev
```

Open the URL Vite prints in the terminal. The gift is at the root of the development server.

To preview the production build:

```bash
npm run build
npm run preview
```

## Anpassungen

- `src/App.tsx`: German gift text, chapters and date form.
- `src/styles.css`: colors, typography, layouts and animation details.
- `src/config.ts`: links and optional WhatsApp number (default empty). Leaving it empty uses the native share sheet, e.g. WhatsApp contact selection, or the clipboard; no sensitive number is published.
- `src/dates.ts`: gift date and published 2026/27 Rathausplatz rink season. Keep future changes in mind.
- `public/images/`: local optimized photos; `public/image-credits.html` lists sources and licenses.
- `portfolio/index.html`: neutral temporary root page; replace this directory with your actual built portfolio later.
- `scripts/stage-pages.mjs`: URL path for this gift and combined deployment output.

Selections are stored only in localStorage on the visitor's device. Nothing is sent automatically or collected by a server. All links and assets are relative to the gift path. The gift is intentionally not linked from the portfolio. noindex discourages indexing, but this is **not access protection**.

## GitHub Pages unter der eigenen GitHub-Adresse

This project is ready for the user-site repository `dahermann2705/dahermann2705.github.io`.

1. Clone the existing repository. Back up or move its existing practice contents if desired. Incorporate the files in this project, including the hidden `.github` folder, into the root of the repo. Do not copy `node_modules`. Keep your existing Git history; do not force-push.
2. Go to repository **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Commit and push to the `main` branch, or change the workflow trigger to match your default branch. The workflow runs `npm ci`, tests, builds and deploys.
4. Check the Actions tab. The intended URLs after a successful deployment:

    - `https://dahermann2705.github.io/` – neutral portfolio placeholder
    - `https://dahermann2705.github.io/hab-was-fuer-dich/winterabenteuer-2026/` – gift

5. Verify the gift URL in a private browser window before making a QR code. Use the complete URL with a trailing slash. Do not link the gift on your public portfolio.

The deploy workflow is based on the official Vite GitHub Pages example: https://vite.dev/guide/static-deploy#github-pages. The `base: "./"` in Vite keeps the output portable for nested folders.

## Publish-ready static files and archive

```bash
npm run build:pages
```

The `pages/` folder contains the full publish-ready site. Use it as your Pages artifact. To preview that exact assembled structure without GitHub:

```bash
python -m http.server 8080 --directory pages
```

Open `http://localhost:8080/hab-was-fuer-dich/winterabenteuer-2026/`. To archive the gift later, zip only the gift's nested folder with all assets. Unzip and serve it via a local HTTP server; opening index.html directly via file:// may fail due to module restrictions. No external service is needed to render it except the recipient intentionally sharing a message or visiting a venue link.

For future gifts, add separate source projects and extend the staging script to copy their build output under other dated subpaths. Preserve the existing gift folder and URL for the printed QR.

## Test status

```bash
npm test
npm run build:pages
```

Tested date validation, deduplication, German/Austrian date formatting, seasonal rink logic, message generation and TypeScript production build. Real iPhone/Safari and live GitHub deployment still require a test.

Before gifting:
- Test the "Jaaa!" button, scrolling, adding/removing dates, sharing and copying.
- Check on iPhone Safari or Browserling (especially sticky sections, iOS date inputs, safe areas and the share sheet).
- Confirm the venue opening hours on the chosen date. Café Neko offers drinks, cakes and snacks, not a guaranteed full breakfast. The Eistraum pauses from January 7–21, 2027, and is closed December 31, 2026. Bummeln is the fallback.
- Verify that the final URL works publicly, then generate the QR.

## Eigenständige HTML-Datei

```bash
npm run build:archive
```

This creates `winterabenteuer-2026.html` with all visual assets, fonts, CSS and JS embedded. Download and double-click it to preview the gift without a web server. The share sheet or clipboard can be unavailable in the file:// context; the form offers manual copy as a fallback. For the actual QR and full online use, deploy the normal Pages build.

Vite is configured for modern browsers currently supported by the project, including Safari 16.4+; visual compatibility is not a guarantee without browser testing.
