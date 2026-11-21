# PolloDEV Portfolio

Bilingual developer portfolio for [PolloDEV](https://github.com/Perrodevs). Built with React, TypeScript, and Vite.

## Development

Use Node.js 24 or newer.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Project copy and translations live in `src/content.ts`. Artwork lives in `public/art`. The build generates static HTML for the Spanish and English home pages and project detail pages, plus a sitemap and a 404 page.

## Deployment

In repository settings, select **Pages → Source → GitHub Actions**. Push to `main` or run **Deploy portfolio to GitHub Pages** from the Actions tab. The workflow builds and deploys `dist/`.
