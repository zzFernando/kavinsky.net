# kavinsky.net

Personal research index for Fernando Kavinsky (Fernando Souza da Silveira). The site is a static, dependency-free HTML/CSS project deployed with Firebase Hosting.

## Structure

- `index.html` — homepage markup and metadata (Vite entry)
- `src/` — `style.css` and `main.js`, bundled by Vite
- `public/` — files copied as-is (images, `population-field`, 404, robots, sitemap)
- `404.html` — matching not-found page
- `assets/images/` — published portraits, research figures, and project imagery
- `firebase.json` — Firebase Hosting configuration and cache rules

## Local preview

Serve the repository root with any static HTTP server. For example:

```bash
npm install
npm run dev     # local dev server
npm run build   # outputs dist/
```

The layout is designed around 375 px, 768 px, and 1440 px+ viewports.

## Deploy

```bash
npm run build && firebase deploy
```
